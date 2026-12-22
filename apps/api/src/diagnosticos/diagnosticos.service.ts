import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ServicioPrisma } from '../datos/prisma.service';
import { bloquearEstudiante } from '../datos/bloqueo-estudiante';
import type { Participante } from '../identidad/autenticacion.service';
import type { Diagnostico, Prisma } from '../generated/prisma/client';
import { pasos, type Rubrica } from '../catalogo/rubrica';
import { RespuestaDto, InicioDto } from './diagnostico.dto';
import {
  clasificar,
  ejercicio as prepararEjercicio,
  piloto,
  planificar,
} from './reglas';

type Tx = Prisma.TransactionClient;
type Accion = 'pause' | 'resume' | 'view' | 'answer';
const fechaLimite = (seconds: number) => new Date(Date.now() + seconds * 1000);
const detalles = {
  answers: { select: { step: true, choice: true } },
  variant: { include: { revision: { select: { difficulty: true } } } },
} as const;
type Ejercicio = Prisma.EjercicioDiagnosticoGetPayload<{
  include: typeof detalles;
}>;

function presentar(d: Diagnostico, ejercicio: Ejercicio) {
  const paso = pasos[ejercicio.answers.length];
  const resumen = {
    id: d.id,
    institutionId: d.institutionId,
    competencyId: d.competencyId,
    state: d.state,
    reason: d.reason,
    number: ejercicio.number,
    limitItems: d.limitItems,
    limitSeconds: d.limitSeconds,
    blockCount: d.blockCount,
    deadline: d.state === 'ACTIVE' ? d.deadline.toISOString() : null,
  };
  if (d.state === 'FINISHED') return { ...resumen, next: null };
  return {
    ...resumen,
    next: {
      prompt: ejercicio.variant.prompt,
      difficulty: ejercicio.variant.revision.difficulty,
      ...prepararEjercicio(
        ejercicio.variant.rubric as unknown as Rubrica,
        paso,
      ),
    },
  };
}

@Injectable()
export class ServicioDiagnosticos {
  constructor(private readonly prisma: ServicioPrisma) {}
  private get db() {
    return this.prisma.db;
  }

  listar(participante: Participante) {
    return this.db.diagnostico
      .findMany({
        where: { studentId: participante.id, member: { role: 'STUDENT' } },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          institutionId: true,
          competencyId: true,
          state: true,
          deadline: true,
          createdAt: true,
        },
      })
      .then((filas) =>
        filas.map((fila) => ({
          ...fila,
          state:
            fila.state === 'ACTIVE' && fila.deadline <= new Date()
              ? 'PAUSED'
              : fila.state,
        })),
      );
  }

  private async seleccionar(
    tx: Tx,
    idCompetencia: string,
    nivel: number,
    idDiagnostico: string | null,
    idEstudiante: string,
    seleccion: string,
    revisarPrevia = false,
  ) {
    await bloquearEstudiante(tx, idEstudiante);
    // Selecciona la última versión antes de excluir variantes sin rúbrica.
    const [mejor] = await tx.$queryRaw<
      {
        questionId: string;
        version: number;
        position: number;
        prior: boolean;
      }[]
    >`
      SELECT v.pregunta_id AS "questionId", v.version, v.posicion AS position, q.competencia_id <> ${idCompetencia}::uuid AS prior
      FROM preguntas q
      JOIN LATERAL (
        SELECT version,dificultad FROM versiones_pregunta
        WHERE pregunta_id = q.id ORDER BY version DESC LIMIT 1
      ) r ON true
      JOIN variantes_pregunta v ON v.pregunta_id = q.id AND v.version = r.version
      WHERE (q.competencia_id = ${idCompetencia}::uuid OR (${revisarPrevia} AND EXISTS (
        SELECT 1 FROM prerrequisitos p WHERE p.previa_id = q.competencia_id
          AND p.dependiente_id = ${idCompetencia}::uuid
      )))
      AND v.rubrica IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM tareas_recuperacion t
        JOIN diagnosticos d ON d.id=t.diagnostico_id
        JOIN variantes_pregunta reserved ON reserved.pregunta_id=t.pregunta_id
          AND reserved.version=t.version AND reserved.posicion=t.posicion
        WHERE d.estudiante_id=${idEstudiante}::uuid AND t.modo='VERIFICACION' AND t.enviado_en IS NULL
          AND lower(trim(reserved.enunciado))=lower(trim(v.enunciado))
      )
      AND NOT EXISTS (
        SELECT 1 FROM ejercicios_diagnostico i
        JOIN variantes_pregunta seen USING (pregunta_id,version,posicion)
        WHERE i.diagnostico_id = ${idDiagnostico}::uuid AND seen.enunciado = v.enunciado
      )
      ORDER BY prior DESC, abs(r.dificultad - ${nivel}::int), q.id, v.posicion
      LIMIT 1`;
    if (!mejor) return null;
    const { prior: previa, ...variante } = mejor;
    return {
      ...variante,
      selection: previa ? 'calculation_prerequisite' : seleccion,
    };
  }

  async iniciar(participante: Participante, cuerpo: InicioDto) {
    if (
      !participante.memberships.some(
        (m) => m.institutionId === cuerpo.institutionId && m.role === 'STUDENT',
      )
    )
      throw new ForbiddenException();
    return this.db.$transaction(async (tx) => {
      await tx.competencia.findUniqueOrThrow({
        where: { id: cuerpo.competencyId },
        select: { id: true },
      });
      const primero = await this.seleccionar(
        tx,
        cuerpo.competencyId,
        piloto.initialDifficulty,
        null,
        participante.id,
        'initial',
      );
      if (!primero)
        throw new ConflictException(
          'Faltan variantes con rúbrica para esta competencia',
        );
      const diagnostico = await tx.diagnostico.create({
        data: {
          ...cuerpo,
          studentId: participante.id,
          ...piloto,
          deadline: fechaLimite(piloto.limitSeconds),
          reason: 'initial',
        },
      });
      const ejercicio = await tx.ejercicioDiagnostico.create({
        data: { ...primero, diagnosticId: diagnostico.id, number: 1 },
        include: detalles,
      });
      return presentar(diagnostico, ejercicio);
    });
  }

  ejecutar(
    participante: Participante,
    id: string,
    accion: Accion,
    responder?: RespuestaDto,
  ) {
    return this.db.$transaction(async (tx) => {
      // Procesa en orden los reintentos y cambios de estado antes de leer el paso actual.
      const [bloqueado] = await tx.$queryRaw<
        { id: string }[]
      >`SELECT d.id FROM diagnosticos d
 JOIN membresias m ON m.institucion_id=d.institucion_id AND m.usuario_id=d.estudiante_id
 WHERE d.id=${id}::uuid AND d.estudiante_id=${participante.id}::uuid AND m.rol='ESTUDIANTE' FOR UPDATE OF d`;
      if (!bloqueado) throw new NotFoundException();
      const d = await tx.diagnostico.findUniqueOrThrow({ where: { id } });
      if (responder) {
        const anterior = await tx.respuestaDiagnostico.findUnique({
          where: {
            diagnosticId_requestId: {
              diagnosticId: id,
              requestId: responder.requestId,
            },
          },
        });
        if (anterior) {
          if (
            anterior.number !== responder.number ||
            anterior.step !== responder.step ||
            anterior.choice !== responder.choice
          )
            throw new ConflictException(
              'El identificador corresponde a otra respuesta',
            );
          return anterior.response;
        }
      }
      const ejercicio = await tx.ejercicioDiagnostico.findFirstOrThrow({
        where: { diagnosticId: id },
        orderBy: { number: 'desc' },
        include: detalles,
      });
      const vencido = d.state === 'ACTIVE' && d.deadline <= new Date();
      if (vencido || (accion === 'pause' && d.state === 'ACTIVE')) {
        d.state = 'PAUSED';
        d.reason = vencido ? 'time_limit' : 'manual';
        await tx.diagnostico.update({
          where: { id },
          data: { state: d.state, reason: d.reason },
        });
        if (vencido && responder)
          return { ...presentar(d, ejercicio), accepted: false };
      }
      if (accion === 'resume' && d.state === 'PAUSED') {
        const reanudado = await tx.diagnostico.update({
          where: { id },
          data: {
            state: 'ACTIVE',
            reason: 'resumed',
            deadline: fechaLimite(d.limitSeconds),
            blockCount: 0,
          },
        });
        return presentar(reanudado, ejercicio);
      }
      if (!responder) return presentar(d, ejercicio);
      if (
        d.state !== 'ACTIVE' ||
        responder.number !== ejercicio.number ||
        responder.step !== pasos[ejercicio.answers.length]
      )
        throw new ConflictException('La sesión no admite este paso');
      const rubrica = ejercicio.variant.rubric as unknown as Rubrica;
      if (
        responder.choice !== null &&
        responder.choice >= rubrica[responder.step].options.length
      )
        throw new BadRequestException('Opción inválida');
      ejercicio.answers.push({
        step: responder.step,
        choice: responder.choice,
      });
      const respuesta =
        ejercicio.answers.length === pasos.length
          ? await this.avanzar(tx, d, ejercicio, rubrica)
          : presentar(d, ejercicio);
      await tx.respuestaDiagnostico.create({
        data: { ...responder, diagnosticId: id, response: respuesta },
      });
      return respuesta;
    });
  }

  private async avanzar(
    tx: Tx,
    d: Diagnostico,
    ejercicio: Ejercicio,
    rubrica: Rubrica,
  ) {
    const decision = clasificar(rubrica, ejercicio.answers);
    await tx.ejercicioDiagnostico.update({
      where: {
        diagnosticId_number: { diagnosticId: d.id, number: ejercicio.number },
      },
      data: decision,
    });
    const objetivo = planificar(
      decision.finding,
      ejercicio.variant.revision.difficulty,
    );
    const elegida = await this.seleccionar(
      tx,
      d.competencyId,
      objetivo.level,
      d.id,
      d.studentId,
      objetivo.selection,
      decision.finding === 'CALCULATION',
    );
    const totalBloque = d.blockCount + 1;
    const pausar = totalBloque >= d.limitItems;
    const actualizado = await tx.diagnostico.update({
      where: { id: d.id },
      data: {
        blockCount: totalBloque,
        state: !elegida ? 'FINISHED' : pausar ? 'PAUSED' : 'ACTIVE',
        reason: !elegida
          ? 'catalog_exhausted'
          : pausar
            ? 'item_limit'
            : elegida.selection,
      },
    });
    const siguiente = elegida
      ? await tx.ejercicioDiagnostico.create({
          data: {
            ...elegida,
            diagnosticId: d.id,
            number: ejercicio.number + 1,
          },
          include: detalles,
        })
      : ejercicio;
    return { ...presentar(actualizado, siguiente), decision };
  }
}
