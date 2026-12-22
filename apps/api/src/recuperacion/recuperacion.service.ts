import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ServicioCatalogo } from '../catalogo/catalogo.service';
import { pasos } from '../catalogo/pasos';
import type { Rubrica } from '../catalogo/rubrica';
import { ServicioPrisma } from '../datos/prisma.service';
import { bloquearEstudiante } from '../datos/bloqueo-estudiante';
import { clasificar, ejercicio } from '../diagnosticos/reglas';
import type {
  Diagnostico,
  Prisma,
  Recuperacion,
  NodoRecuperacion,
} from '../generated/prisma/client';
import type { Accion, RespuestaDto } from './recuperacion.dto';
import { normalizar, politica, progresion, tutor } from './reglas';
import { seleccionarTarea } from './seleccion';

type Tx = Prisma.TransactionClient;
const detallesTarea = {
  variant: true,
  hints: {
    orderBy: { level: 'asc' as const },
    select: { level: true, text: true },
  },
};
type Tarea = Prisma.TareaRecuperacionGetPayload<{
  include: typeof detallesTarea;
}>;
const fechaLimite = (d: Diagnostico) =>
  new Date(Date.now() + d.limitSeconds * 1000);

function presentar(tarea: Tarea) {
  const {
    id,
    mode: modo,
    variant: variante,
    number: numero,
    hints: pistas,
  } = tarea;
  const base = { id, mode: modo, number: numero, prompt: variante.prompt };
  if (modo === 'VERIFY') return base;
  if (modo === 'PRACTICE') return { ...base, hints: pistas };
  return {
    ...base,
    checks: pasos.map((paso) =>
      ejercicio(variante.rubric as unknown as Rubrica, paso),
    ),
  };
}

@Injectable()
export class ServicioRecuperacion {
  constructor(
    private readonly prisma: ServicioPrisma,
    private readonly catalogo: ServicioCatalogo,
  ) {}

  async ejecutar(idEstudiante: string, idDiagnostico: string, accion: Accion) {
    return this.prisma.db.$transaction(async (tx) => {
      const d = await tx.diagnostico.findFirstOrThrow({
        where: {
          id: idDiagnostico,
          studentId: idEstudiante,
          member: { role: 'STUDENT' },
        },
      });
      await bloquearEstudiante(tx, idEstudiante);
      const condiciones = { diagnosticId: idDiagnostico };
      let route = await tx.recuperacion.findUnique({ where: condiciones });
      if (!route) {
        if (accion.type !== 'start') throw new NotFoundException();
        route = await this.inicializar(tx, d);
      }
      if (route.state === 'ACTIVE' && route.deadline <= new Date()) {
        route = await tx.recuperacion.update({
          where: condiciones,
          data: { state: 'PAUSED', reason: 'time_limit' },
        });
      }
      if (accion.type === 'pause' && route.state === 'ACTIVE')
        route = await tx.recuperacion.update({
          where: condiciones,
          data: { state: 'PAUSED', reason: 'manual' },
        });
      if (
        accion.type === 'resume' &&
        (route.state === 'PAUSED' || route.state === 'PENDING')
      )
        route = await tx.recuperacion.update({
          where: condiciones,
          data: {
            state: 'ACTIVE',
            reason: 'resumed',
            deadline: fechaLimite(d),
            blockCount: 0,
          },
        });
      if (accion.type === 'answers' || accion.type === 'hints') {
        if (route.state !== 'ACTIVE')
          return { ...(await this.vista(tx, route)), accepted: false };
        const tarea = await tx.tareaRecuperacion.findFirst({
          where: { diagnosticId: idDiagnostico, submittedAt: null },
          include: detallesTarea,
        });
        if (!tarea) throw new ConflictException();
        const nodo = await tx.nodoRecuperacion.findUniqueOrThrow({
          where: {
            diagnosticId_ordinal: {
              diagnosticId: idDiagnostico,
              ordinal: tarea.ordinal,
            },
          },
        });
        if (accion.type === 'hints') {
          if (tarea.mode !== 'PRACTICE')
            throw new ForbiddenException('Ayuda deshabilitada');
          const { taskId: idTarea, level: nivel } = accion.hint;
          if (tarea.id !== idTarea || nivel > tarea.hints.length + 1)
            throw new ConflictException();
          if (nivel === tarea.hints.length + 1) {
            const { text: texto } = tutor(
              nivel,
              tarea.variant.hints,
              nodo.finding,
            );
            await tx.pistaRecuperacion.create({
              data: { taskId: idTarea, level: nivel, text: texto },
            });
          }
        } else {
          route = await this.responder(
            tx,
            d,
            route,
            nodo,
            tarea,
            accion.answer,
          );
        }
      }
      if (route.state === 'ACTIVE') route = await this.asignar(tx, d, route);
      return this.vista(tx, route);
    });
  }

  private async inicializar(tx: Tx, d: Diagnostico) {
    if (d.state === 'ACTIVE')
      throw new ConflictException('Termina o pausa el diagnóstico');
    const ejercicios = await tx.ejercicioDiagnostico.findMany({
      where: { diagnosticId: d.id, finding: { not: null } },
      orderBy: { number: 'desc' },
      select: {
        finding: true,
        variant: {
          select: {
            revision: {
              select: {
                difficulty: true,
                question: { select: { competencyId: true } },
              },
            },
          },
        },
      },
    });
    const evidencia = (id: string) =>
      ejercicios.find((i) => i.variant.revision.question.competencyId === id);
    const objetivo = evidencia(d.competencyId);
    if (!objetivo) throw new ConflictException('Falta evidencia del objetivo');
    const previa = await this.catalogo.ordenadas(d.competencyId, tx);
    const verificado = await tx.nodoRecuperacion.findMany({
      where: {
        mastered: true,
        competencyId: { in: previa.map((p) => p.id) },
        recovery: {
          diagnostic: {
            studentId: d.studentId,
            institutionId: d.institutionId,
          },
        },
      },
      select: { competencyId: true },
    });
    const dominado = new Set(verificado.map((n) => n.competencyId));
    const pendiente = previa
      .filter((p) => {
        const actual = evidencia(p.id);
        return actual ? actual.finding !== 'CORRECT' : !dominado.has(p.id);
      })
      .map((p) => p.id);
    const nodos = [...pendiente, d.competencyId].map(
      (idCompetencia, ordinal) => {
        const ejercicio = evidencia(idCompetencia);
        const hallazgo = ejercicio?.finding ?? 'INSUFFICIENT';
        return {
          ordinal,
          competencyId: idCompetencia,
          finding: hallazgo,
          difficulty:
            ejercicio?.variant.revision.difficulty ?? d.initialDifficulty,
          mode:
            hallazgo === 'CORRECT'
              ? ('VERIFY' as const)
              : ('PRACTICE' as const),
        };
      },
    );
    return tx.recuperacion.create({
      data: {
        diagnosticId: d.id,
        ...politica,
        deadline: fechaLimite(d),
        reason: 'diagnostic_evidence',
        nodes: { create: nodos },
      },
    });
  }

  private async asignar(tx: Tx, d: Diagnostico, route: Recuperacion) {
    const idDiagnostico = d.id;
    if (
      await tx.tareaRecuperacion.findFirst({
        where: { diagnosticId: idDiagnostico, submittedAt: null },
        select: { id: true },
      })
    )
      return route;
    const nodo = await tx.nodoRecuperacion.findFirst({
      where: { diagnosticId: idDiagnostico, mastered: false },
      orderBy: { ordinal: 'asc' },
    });
    if (!nodo)
      return tx.recuperacion.update({
        where: { diagnosticId: idDiagnostico },
        data: { state: 'MASTERED', reason: 'verified' },
      });
    let siguiente = await seleccionarTarea(tx, d.studentId, nodo);
    if (!siguiente && nodo.mode === 'RECHECK') {
      // Sin una rúbrica evaluada, un resultado incorrecto por sí solo no identifica la causa.
      await tx.nodoRecuperacion.update({
        where: {
          diagnosticId_ordinal: {
            diagnosticId: idDiagnostico,
            ordinal: nodo.ordinal,
          },
        },
        data: { mode: 'PRACTICE', finding: 'INSUFFICIENT' },
      });
      siguiente = await seleccionarTarea(tx, d.studentId, {
        ...nodo,
        mode: 'PRACTICE',
      });
    }
    if (!siguiente)
      return tx.recuperacion.update({
        where: { diagnosticId: idDiagnostico },
        data: {
          state: 'PENDING',
          reason:
            nodo.mode === 'VERIFY'
              ? 'no_unseen_equivalent'
              : 'no_practice_variant',
        },
      });
    const { level: nivel, ...tarea } = siguiente;
    if (
      nodo.finding === 'INSUFFICIENT' &&
      nodo.mode === 'PRACTICE' &&
      nivel !== nodo.difficulty
    ) {
      await tx.nodoRecuperacion.update({
        where: {
          diagnosticId_ordinal: {
            diagnosticId: idDiagnostico,
            ordinal: nodo.ordinal,
          },
        },
        data: { difficulty: nivel },
      });
    }
    await tx.tareaRecuperacion.create({ data: tarea });
    return route;
  }

  private async responder(
    tx: Tx,
    d: Diagnostico,
    route: Recuperacion,
    nodo: NodoRecuperacion,
    tarea: Tarea,
    entrada: RespuestaDto,
  ) {
    if (entrada.taskId !== tarea.id)
      throw new ConflictException('Actividad desactualizada');
    let hallazgo = nodo.finding;
    let correcto: boolean;
    if (tarea.mode === 'RECHECK') {
      const { choices } = entrada;
      const rubrica = tarea.variant.rubric as unknown as Rubrica;
      if (
        !choices ||
        entrada.answer !== undefined ||
        pasos.some((s, i) => choices[i] >= rubrica[s].options.length)
      )
        throw new BadRequestException();
      hallazgo = clasificar(
        rubrica,
        pasos.map((paso, i) => ({ step: paso, choice: choices[i] })),
      ).finding;
      correcto = hallazgo === 'CORRECT';
    } else {
      if (entrada.answer === undefined || entrada.choices !== undefined)
        throw new BadRequestException();
      correcto =
        normalizar(entrada.answer) === normalizar(tarea.variant.solution);
      if (!correcto && tarea.mode === 'VERIFY') hallazgo = 'INSUFFICIENT';
    }
    const { outcome: resultado, ...progreso } = progresion(
      tarea.mode,
      correcto,
      tarea.hints.length > 0,
      nodo.streak,
      route.threshold,
    );
    await tx.tareaRecuperacion.update({
      where: { id: tarea.id },
      data: { correct: correcto, outcome: resultado, submittedAt: new Date() },
    });
    await tx.nodoRecuperacion.update({
      where: {
        diagnosticId_ordinal: { diagnosticId: d.id, ordinal: nodo.ordinal },
      },
      data: { ...progreso, finding: hallazgo },
    });
    const totalBloque = route.blockCount + 1;
    const terminado = progreso.mastered && nodo.competencyId === d.competencyId;
    const pausar = !terminado && totalBloque >= d.limitItems;
    return tx.recuperacion.update({
      where: { diagnosticId: d.id },
      data: {
        blockCount: totalBloque,
        state: terminado ? 'MASTERED' : pausar ? 'PAUSED' : 'ACTIVE',
        reason: pausar ? 'item_limit' : resultado,
      },
    });
  }

  private async vista(tx: Tx, route: Recuperacion) {
    const idDiagnostico = route.diagnosticId;
    const nodos = await tx.nodoRecuperacion.findMany({
      where: { diagnosticId: idDiagnostico },
      orderBy: { ordinal: 'asc' },
      include: { competency: { select: { title: true } } },
    });
    const tarea =
      route.state === 'ACTIVE'
        ? await tx.tareaRecuperacion.findFirst({
            where: { diagnosticId: idDiagnostico, submittedAt: null },
            include: detallesTarea,
          })
        : null;
    return { ...route, nodes: nodos, task: tarea ? presentar(tarea) : null };
  }
}
