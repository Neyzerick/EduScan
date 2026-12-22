import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ServicioPrisma } from '../datos/prisma.service';
import type { Participante } from '../identidad/autenticacion.service';

const misiones = [
  {
    id: 'mercado',
    title: 'Un día de mercado',
    badge: 'Compra inteligente',
    prompt:
      'En el mercado compras 3 bolsas de mandarinas a 6 Bs cada una. Pagas con 50 Bs. ¿Cuánto cambio recibes?',
    unit: 'Bs',
    answer: 32,
  },
  {
    id: 'teleferico',
    title: 'Viaje en teleférico',
    badge: 'En las alturas',
    prompt:
      'En cada cabina viajan 8 personas. Si hay 56 personas en la fila, ¿cuántas cabinas necesitan para viajar todas?',
    unit: 'cabinas',
    answer: 7,
  },
  {
    id: 'merienda',
    title: 'Una merienda compartida',
    badge: 'Reparto justo',
    prompt:
      'Preparas 36 empanadas para compartir. Guardas una cuarta parte para mañana. ¿Cuántas puedes repartir hoy?',
    unit: 'empanadas',
    answer: 27,
  },
];
function ambito(participante: Participante, idInstitucion: string) {
  if (
    !participante.memberships.some(
      (m) => m.institutionId === idInstitucion && m.role === 'STUDENT',
    )
  )
    throw new ForbiddenException();
  return { institutionId: idInstitucion, studentId: participante.id };
}
@Injectable()
export class ServicioEstudiante {
  constructor(private readonly prisma: ServicioPrisma) {}
  async resumen(participante: Participante, idInstitucion: string) {
    const condiciones = ambito(participante, idInstitucion);
    const db = this.prisma.db;
    const [catalogo, sesiones, completado, dominado, assigned] =
      await Promise.all([
        db.$queryRaw<
          {
            id: string;
            title: string;
            grade: number;
            objective: string;
            prerequisites: string[];
            ready: boolean;
          }[]
        >`
 SELECT c.id,c.titulo AS title,c.grado AS grade,c.objetivo AS objective,
 ARRAY(SELECT prev.titulo FROM prerrequisitos p JOIN competencias prev ON prev.id=p.previa_id
       WHERE p.dependiente_id=c.id ORDER BY prev.codigo) AS prerequisites, EXISTS (
 SELECT 1 FROM preguntas q JOIN variantes_pregunta v ON q.id=v.pregunta_id
 WHERE q.competencia_id=c.id AND v.rubrica IS NOT NULL
 AND v.version=(SELECT max(version) FROM versiones_pregunta WHERE pregunta_id=q.id)
 ) AS ready FROM competencias c ORDER BY c.grado,c.codigo`,
        db.diagnostico.findMany({
          where: condiciones,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            competencyId: true,
            state: true,
            deadline: true,
            createdAt: true,
            recovery: { select: { state: true, deadline: true } },
            _count: {
              select: { items: { where: { finding: { not: null } } } },
            },
          },
        }),
        db.misionCompletada.findMany({
          where: condiciones,
          select: { questId: true, completedAt: true },
        }),
        db.nodoRecuperacion.findMany({
          where: { mastered: true, recovery: { diagnostic: condiciones } },
          distinct: ['competencyId'],
          select: { competencyId: true },
        }),
        db.asignacionGrupo.findMany({
          where: {
            institutionId: idInstitucion,
            group: { members: { some: { userId: participante.id } } },
          },
          select: { competencyId: true },
        }),
      ]);
    const verificado = new Set(dominado.map((m) => m.competencyId));
    const estado = (estado: string, fechaLimite: Date) =>
      estado === 'ACTIVE' && fechaLimite <= new Date() ? 'PAUSED' : estado;
    return {
      catalog: catalogo.map((c) => ({
        ...c,
        assigned: assigned.some((a) => a.competencyId === c.id),
        mastered: verificado.has(c.id),
      })),
      sessions: sesiones.map((s) => ({
        id: s.id,
        competencyId: s.competencyId,
        createdAt: s.createdAt,
        state: estado(s.state, s.deadline),
        problems: s._count.items,
        recovery: s.recovery
          ? estado(s.recovery.state, s.recovery.deadline)
          : null,
      })),
      quests: misiones.map(
        ({ id, title: titulo, badge, prompt: enunciado, unit }) => ({
          id,
          title: titulo,
          badge,
          prompt: enunciado,
          unit,
          completedAt:
            completado.find((c) => c.questId === id)?.completedAt ?? null,
        }),
      ),
    };
  }
  async enviar(
    participante: Participante,
    idInstitucion: string,
    idMision: string,
    responder: number,
  ) {
    const clave = { ...ambito(participante, idInstitucion), questId: idMision };
    const mision = misiones.find((q) => q.id === idMision);
    if (!mision) throw new NotFoundException();
    if (responder !== mision.answer) return { correct: false };
    await this.prisma.db.misionCompletada.createMany({
      data: [clave],
      skipDuplicates: true,
    });
    return { correct: true, badge: mision.badge };
  }
}
