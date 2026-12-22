export const pasos = [
  'interpretation',
  'data',
  'vocabulary',
  'operation',
  'calculation',
] as const;
export type Paso = (typeof pasos)[number];
