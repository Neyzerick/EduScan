export function contadores() {
  return {
    diagnostic: 0,
    practice: 0,
    verify: 0,
    recheck: 0,
    correct: 0,
    attempts: 0,
    missions: 0,
    mastered: 0,
    comprehension: 0,
    operation: 0,
    calculation: 0,
    insufficient: 0,
  };
}
type Contadores = ReturnType<typeof contadores>;
export type Evento = {
  student: string | null;
  quantity: number;
  kind: 'diagnostic' | 'practice' | 'verify' | 'recheck' | 'missions';
  correct: boolean;
  topic?: string;
  finding?: string;
  mastered?: boolean;
};
export function resumir(
  students: { id: string; name: string }[],
  eventos: Evento[],
  agrupar: boolean,
) {
  const totales = contadores();
  const filas = new Map(students.map((s) => [s.id, { ...s, ...contadores() }]));
  const temas = new Map<string, Contadores>();
  function cantidad(c: Contadores, e: Evento) {
    c[e.kind] += e.quantity;
    if (e.kind === 'missions') return;
    c.attempts += e.quantity;
    if (e.correct) c.correct += e.quantity;
    if (e.mastered) c.mastered += e.quantity;
    switch (e.finding) {
      case 'COMPREHENSION':
        c.comprehension += e.quantity;
        break;
      case 'OPERATION':
        c.operation += e.quantity;
        break;
      case 'CALCULATION':
        c.calculation += e.quantity;
        break;
      case 'INSUFFICIENT':
        c.insufficient += e.quantity;
        break;
    }
  }
  for (const evento of eventos) {
    cantidad(totales, evento);
    const fila = evento.student && filas.get(evento.student);
    if (fila) cantidad(fila, evento);
    if (evento.topic) {
      const tema = temas.get(evento.topic) ?? contadores();
      cantidad(tema, evento);
      temas.set(evento.topic, tema);
    }
  }
  return {
    totals: totales,
    students: agrupar ? [] : [...filas.values()],
    topics: [...temas]
      .map(([titulo, c]) => ({ title: titulo, ...c }))
      .sort((a, b) => a.title.localeCompare(b.title, 'es')),
  };
}
export function recomendacion(t: Contadores) {
  if (!t.attempts)
    return 'Todavía no hay problemas respondidos en este período.';
  if (
    t.comprehension > 0 &&
    t.comprehension >= Math.max(t.operation, t.calculation)
  )
    return 'Lean el problema en voz alta y separen la pregunta de los datos útiles.';
  if (t.operation > 0 && t.operation >= t.calculation)
    return 'Antes de calcular, expliquen cómo se relacionan las cantidades.';
  if (t.calculation > 0)
    return 'Descompongan el cálculo en pasos y comprueben el resultado.';
  if (t.insufficient > 0)
    return 'Revisen los pasos que faltan antes de sacar conclusiones.';
  return 'Prueben un problema nuevo y expliquen la estrategia con sus propias palabras.';
}
