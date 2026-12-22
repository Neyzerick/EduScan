import type { ModoRecuperacion, Hallazgo } from '../generated/prisma/client';

export const politica = { rules: 'recovery-1', threshold: 2 };
export function normalizar(texto: string) {
  return texto
    .normalize('NFC')
    .toLocaleLowerCase('es-BO')
    .trim()
    .replace(/\s+/g, ' ');
}

export function progresion(
  modo: ModoRecuperacion,
  correcto: boolean,
  assisted: boolean,
  racha: number,
  umbral: number,
) {
  if (modo === 'VERIFY') {
    if (!correcto)
      return {
        mode: 'RECHECK',
        streak: 0,
        mastered: false,
        outcome: 'verify_error',
      } as const;
    const dominado = racha + 1 >= umbral;
    return {
      mode: 'VERIFY',
      streak: racha + 1,
      mastered: dominado,
      outcome: dominado ? 'independent' : 'confirm_again',
    } as const;
  }
  if (modo === 'RECHECK')
    return {
      mode: 'PRACTICE',
      streak: 0,
      mastered: false,
      outcome: 'return_to_practice',
    } as const;
  if (correcto && !assisted)
    return {
      mode: 'VERIFY',
      streak: 0,
      mastered: false,
      outcome: 'ready_to_verify',
    } as const;
  return {
    mode: 'PRACTICE',
    streak: 0,
    mastered: false,
    outcome: correcto ? 'assisted' : 'practice_error',
  } as const;
}

export function tutor(nivel: number, pistas: string[], hallazgo: Hallazgo) {
  const enfocar =
    hallazgo === 'COMPREHENSION'
      ? '¿Qué te piden y qué datos sirven?'
      : 'Identifica los datos necesarios.';
  const enunciados = [
    enfocar,
    '¿Cómo se relacionan esas cantidades?',
    'Escribe el primer paso sin terminar el cálculo.',
  ];
  return {
    stage: ['data', 'relation', 'partial_step'][nivel - 1],
    text: enunciados[nivel - 1] + ' ' + (pistas[nivel - 1] ?? ''),
  };
}
