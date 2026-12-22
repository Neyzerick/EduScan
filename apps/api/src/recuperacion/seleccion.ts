import type { Prisma, NodoRecuperacion } from '../generated/prisma/client';
import { normalizar } from './reglas';

export async function seleccionarTarea(
  tx: Prisma.TransactionClient,
  idEstudiante: string,
  nodo: NodoRecuperacion,
) {
  const {
    competencyId: idCompetencia,
    mode: modo,
    difficulty: dificultad,
    diagnosticId: idDiagnostico,
  } = nodo;
  const preguntas = await tx.pregunta.findMany({
    where: { competencyId: idCompetencia },
    orderBy: { id: 'asc' },
    select: {
      versions: {
        take: 1,
        orderBy: { version: 'desc' },
        select: {
          difficulty: true,
          objective: true,
          variants: {
            orderBy: { position: 'asc' },
            select: {
              questionId: true,
              position: true,
              version: true,
              prompt: true,
              rubric: true,
            },
          },
        },
      },
    },
  });
  const ultimo = await tx.tareaRecuperacion.findFirst({
    where: { diagnosticId: idDiagnostico },
    orderBy: { number: 'desc' },
    include: {
      variant: { include: { revision: { select: { objective: true } } } },
    },
  });
  const anterior =
    ultimo ??
    (await tx.ejercicioDiagnostico.findFirst({
      where: { diagnosticId: idDiagnostico },
      orderBy: { number: 'desc' },
      select: { variant: { select: { prompt: true } } },
    }));
  const enunciadoAnterior = anterior && normalizar(anterior.variant.prompt);
  const exposiciones = await tx.$queryRaw<
    { prompt: string; reserved: boolean }[]
  >`
 SELECT v.enunciado AS prompt,false AS reserved FROM ejercicios_diagnostico i
 JOIN diagnosticos d ON d.id=i.diagnostico_id
 JOIN variantes_pregunta v USING (pregunta_id,version,posicion)
 WHERE d.estudiante_id=${idEstudiante}::uuid
 UNION ALL
 SELECT v.enunciado,(t.modo='VERIFICACION' AND t.enviado_en IS NULL) FROM tareas_recuperacion t
 JOIN diagnosticos d ON d.id=t.diagnostico_id
 JOIN variantes_pregunta v USING (pregunta_id,version,posicion)
 WHERE d.estudiante_id=${idEstudiante}::uuid`;
  const vistos = new Set(exposiciones.map((e) => normalizar(e.prompt)));
  const reservado = new Set(
    exposiciones.filter((e) => e.reserved).map((e) => normalizar(e.prompt)),
  );
  const candidatos = preguntas.flatMap((q) => {
    const rev = q.versions[0];
    if (!rev) return [];
    const opciones = rev.variants.filter((v) => {
      const clave = normalizar(v.prompt);
      if (reservado.has(clave) || clave === enunciadoAnterior) return false;
      if (modo === 'VERIFY')
        return (
          !vistos.has(clave) &&
          rev.difficulty === dificultad &&
          (!nodo.streak ||
            (ultimo?.questionId === v.questionId &&
              ultimo.variant.revision.objective === rev.objective))
        );
      return modo !== 'RECHECK' || !!v.rubric;
    });
    return opciones.map((v) => ({
      v,
      level: rev.difficulty,
      rank:
        modo === 'VERIFY'
          ? -opciones.length
          : Math.abs(rev.difficulty - dificultad) * 2 +
            (vistos.has(normalizar(v.prompt)) ? 0 : 1),
    }));
  });
  const elegida = candidatos.sort((a, b) => a.rank - b.rank)[0];
  if (!elegida) return null;
  const { questionId: idPregunta, version, position: posicion } = elegida.v;
  return {
    level: elegida.level,
    diagnosticId: idDiagnostico,
    ordinal: nodo.ordinal,
    number: (ultimo?.number ?? 0) + 1,
    mode: modo,
    questionId: idPregunta,
    version,
    position: posicion,
  };
}
