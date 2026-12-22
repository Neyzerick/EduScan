import type { Rubrica } from '../catalogo/rubrica';
import { pasos, type Paso } from '../catalogo/pasos';
import type { Hallazgo } from '../generated/prisma/client';

export const piloto = {
  rules: 'diagnostic-1',
  initialDifficulty: 2,
  limitSeconds: 600,
  limitItems: 5,
};

export function clasificar(
  rubrica: Rubrica,
  respuestas: { step: string; choice: number | null }[],
): { finding: Hallazgo; reason: string } {
  const valores = new Map(respuestas.map((a) => [a.step, a.choice]));
  const faltantes = pasos.find((paso) => valores.get(paso) == null);
  if (faltantes)
    return { finding: 'INSUFFICIENT', reason: 'missing:' + faltantes };
  const error = pasos.find(
    (paso) => valores.get(paso) !== rubrica[paso].correct,
  );
  if (!error) return { finding: 'CORRECT', reason: 'all_correct' };
  const hallazgo =
    error === 'operation'
      ? 'OPERATION'
      : error === 'calculation'
        ? 'CALCULATION'
        : 'COMPREHENSION';
  return { finding: hallazgo, reason: 'incorrect:' + error };
}

export function ejercicio(rubrica: Rubrica, paso: Paso) {
  const { instruction, options: opciones } = rubrica[paso];
  return {
    area: pasos.indexOf(paso) < 3 ? 'EduRead' : 'Matemática',
    step: paso,
    instruction,
    options: opciones,
  };
}

export function planificar(hallazgo: Hallazgo, nivel: number) {
  switch (hallazgo) {
    case 'INSUFFICIENT':
      return { level: nivel, selection: 'check_missing_step' };
    case 'COMPREHENSION':
      return { level: nivel, selection: 'eduread_new_prompt' };
    case 'OPERATION':
      return { level: Math.max(1, nivel - 1), selection: 'simpler_relation' };
    case 'CALCULATION':
      return { level: Math.max(1, nivel - 1), selection: 'check_calculation' };
    case 'CORRECT':
      return {
        level: Math.min(3, nivel + 1),
        selection: 'increase_or_maintain',
      };
  }
}
