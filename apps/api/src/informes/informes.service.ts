import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ServicioPrisma } from '../datos/prisma.service';
import type { Participante } from '../identidad/autenticacion.service';
import type { Actividad, Asignacion, Filtros } from './informes.dto';
import { resumir, recomendacion, type Evento } from './metricas';

function obtenerRol(participante: Participante, id: string) {
  const rol = participante.memberships.find(
    (m) => m.institutionId === id,
  )?.role;
  if (!rol || rol === 'STUDENT' || participante.platformAdmin)
    throw new ForbiddenException();
  return rol;
}
function fechas({ from: desde, to: hasta }: Filtros) {
  const gte = new Date(desde + 'T00:00:00-04:00');
  const lt = new Date(Date.parse(hasta + 'T00:00:00-04:00') + 86400000);
  if (!(gte < lt)) throw new BadRequestException('Período inválido');
  return { gte, lt };
}
@Injectable()
export class ServicioInformes {
  constructor(private readonly prisma: ServicioPrisma) {}
  private get db() {
    return this.prisma.db;
  }

  private accesoGrupo(participante: Participante, idInstitucion: string) {
    const rol = obtenerRol(participante, idInstitucion);
    if (rol === 'FAMILY') throw new ForbiddenException();
    return {
      institutionId: idInstitucion,
      ...(rol === 'TEACHER'
        ? { members: { some: { userId: participante.id } } }
        : {}),
    };
  }

  async ambito(participante: Participante, idInstitucion: string) {
    const rol = obtenerRol(participante, idInstitucion);
    if (rol === 'FAMILY') {
      const vinculos = await this.db.vinculoFamiliar.findMany({
        where: { institutionId: idInstitucion, familyId: participante.id },
        select: {
          studentId: true,
          student: { select: { user: { select: { username: true } } } },
          activities: { select: { activity: true } },
        },
      });
      return {
        groups: [],
        competencies: [],
        children: vinculos.map((l) => ({
          id: l.studentId,
          name: l.student.user.username,
          activities: l.activities.map((a) => a.activity),
        })),
      };
    }
    const [grupos, competencies] = await Promise.all([
      this.db.grupoEscolar.findMany({
        where: this.accesoGrupo(participante, idInstitucion),
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          assignments: { select: { competencyId: true } },
        },
      }),
      this.disponibles(),
    ]);
    return { groups: grupos, competencies, children: [] };
  }
  private disponibles(id?: string) {
    return this.db.$queryRaw<{ id: string; title: string; grade: number }[]>`
    SELECT c.id,c.titulo AS title,c.grado AS grade FROM competencias c
    WHERE (${id ?? null}::uuid IS NULL OR c.id=${id ?? null}::uuid)
    AND EXISTS (
      SELECT 1 FROM preguntas q JOIN variantes_pregunta v ON v.pregunta_id=q.id
      WHERE q.competencia_id=c.id AND v.rubrica IS NOT NULL
      AND v.version=(SELECT max(version) FROM versiones_pregunta WHERE pregunta_id=q.id)
    ) ORDER BY c.codigo`;
  }
  async asignar(
    participante: Participante,
    idInstitucion: string,
    datos: Asignacion,
  ) {
    await this.db.grupoEscolar.findFirstOrThrow({
      where: {
        ...this.accesoGrupo(participante, idInstitucion),
        id: datos.groupId,
      },
      select: { id: true },
    });
    if (!(await this.disponibles(datos.competencyId)).length)
      throw new BadRequestException('Falta una evaluación disponible');
    const clave = { institutionId: idInstitucion, ...datos };
    return this.db.asignacionGrupo.upsert({
      where: { institutionId_groupId_competencyId: clave },
      create: clave,
      update: {},
    });
  }
  async completar(
    participante: Participante,
    idInstitucion: string,
    datos: Actividad,
  ) {
    if (obtenerRol(participante, idInstitucion) !== 'FAMILY')
      throw new ForbiddenException();
    const vinculo = {
      institutionId: idInstitucion,
      familyId: participante.id,
      studentId: datos.studentId,
    };
    await this.db.vinculoFamiliar.findUniqueOrThrow({
      where: { institutionId_familyId_studentId: vinculo },
    });
    const clave = { ...vinculo, activity: datos.activity };
    return this.db.actividadFamiliar.upsert({
      where: { institutionId_familyId_studentId_activity: clave },
      create: clave,
      update: {},
    });
  }

  async informe(participante: Participante, f: Filtros, pdf = false) {
    const {
      institutionId: idInstitucion,
      groupId: idGrupo,
      studentId: idEstudiante,
    } = f;
    const periodo = fechas(f);
    const agrupar = participante.platformAdmin;
    if (agrupar && (idEstudiante || idGrupo || pdf))
      throw new ForbiddenException();
    if (!agrupar && !idInstitucion) throw new ForbiddenException();
    const rol = agrupar ? 'GLOBAL' : obtenerRol(participante, idInstitucion!);
    if (rol === 'FAMILY' && (!idEstudiante || idGrupo))
      throw new ForbiddenException();
    if (rol === 'TEACHER' && !idGrupo) throw new ForbiddenException();
    if (pdf && !idEstudiante && !idGrupo) throw new ForbiddenException();
    const institucion = idInstitucion
      ? await this.db.institucion.findUniqueOrThrow({
          where: { id: idInstitucion },
        })
      : null;
    const grupo = idGrupo
      ? await this.db.grupoEscolar.findFirstOrThrow({
          where: {
            ...this.accesoGrupo(participante, idInstitucion!),
            id: idGrupo,
          },
        })
      : null;
    const ambito = {
      institutionId: idInstitucion,
      role: 'STUDENT' as const,
      userId: idEstudiante,
      ...(idGrupo ? { groups: { some: { groupId: idGrupo } } } : {}),
      ...(rol === 'FAMILY'
        ? { guardians: { some: { familyId: participante.id } } }
        : {}),
    };
    // La matrícula y los intentos se leen en la misma instantánea. PostgreSQL devuelve los conteos agrupados.
    const { members: miembros, events: eventos } = await this.db.$transaction(
      async (tx) => {
        const miembros = await tx.membresia.findMany({
          where: ambito,
          select: {
            userId: true,
            user: agrupar ? false : { select: { username: true } },
          },
          orderBy: { user: { username: 'asc' } },
        });
        if (idEstudiante && !miembros.length) throw new NotFoundException();
        if (!miembros.length) return { members: miembros, events: [] };
        const ids = miembros.map((m) => m.userId);
        const eventos = await tx.$queryRaw<Evento[]>`
        WITH eligible AS (
          SELECT id,estudiante_id FROM diagnosticos
          WHERE estudiante_id=ANY(${ids}::uuid[])
            AND (${idInstitucion ?? null}::uuid IS NULL OR institucion_id=${idInstitucion ?? null}::uuid)
        ), attempts AS (
          SELECT d.estudiante_id AS student, 'diagnostic' AS kind, i.hallazgo='CORRECTO' AS correct,
                 CASE i.hallazgo
                  WHEN 'COMPRENSION' THEN 'COMPREHENSION'
                  WHEN 'OPERACION' THEN 'OPERATION'
                  WHEN 'CALCULO' THEN 'CALCULATION'
                  WHEN 'INSUFICIENTE' THEN 'INSUFFICIENT'
                  WHEN 'CORRECTO' THEN 'CORRECT' END AS finding, false AS mastered, q.competencia_id AS topic
          FROM eligible d JOIN ejercicios_diagnostico i ON d.id=i.diagnostico_id
          JOIN respuestas_diagnostico a USING (diagnostico_id,numero)
          JOIN preguntas q ON q.id=i.pregunta_id
          WHERE i.hallazgo IS NOT NULL AND a.paso='calculation'
            AND a.creado_en>=${periodo.gte} AND a.creado_en<${periodo.lt}
          UNION ALL
          SELECT d.estudiante_id,CASE t.modo WHEN 'PRACTICA' THEN 'practice' WHEN 'VERIFICACION' THEN 'verify' WHEN 'REEVALUACION' THEN 'recheck' END,t.correcto,NULL,t.resultado='independent',n.competencia_id
          FROM eligible d JOIN tareas_recuperacion t ON t.diagnostico_id=d.id
          JOIN nodos_recuperacion n USING (diagnostico_id,ordinal)
          WHERE t.enviado_en>=${periodo.gte} AND t.enviado_en<${periodo.lt}
          UNION ALL
          SELECT estudiante_id,'missions',false,NULL,false,NULL FROM misiones_completadas
          WHERE estudiante_id=ANY(${ids}::uuid[])
            AND (${idInstitucion ?? null}::uuid IS NULL OR institucion_id=${idInstitucion ?? null}::uuid)
            AND completado_en>=${periodo.gte} AND completado_en<${periodo.lt}
        )
        SELECT CASE WHEN ${agrupar} THEN NULL ELSE a.student END AS student,
               a.kind,a.correct,a.finding,a.mastered,c.grado||'.º · '||c.titulo AS topic,count(*)::int AS quantity
        FROM attempts a LEFT JOIN competencias c ON c.id=a.topic
        GROUP BY 1,2,3,4,5,6`;
        return { members: miembros, events: eventos };
      },
      { isolationLevel: 'RepeatableRead' },
    );
    const resumen = resumir(
      miembros.map((m) => ({ id: m.userId, name: m.user?.username ?? '' })),
      eventos,
      agrupar,
    );
    return {
      institution: institucion?.name ?? 'Todas las instituciones',
      group: grupo?.name ?? null,
      student: idEstudiante ? resumen.students[0]?.name : null,
      from: f.from,
      to: f.to,
      studentCount: miembros.length,
      ...resumen,
      recommendation: recomendacion(resumen.totals),
    };
  }
}
