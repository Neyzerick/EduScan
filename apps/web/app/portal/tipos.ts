export type ConNombre = { id: string; name: string };
export type Miembro = {
  userId: string;
  user: { username: string };
  role: string;
};
export type Ambito = {
  groups: (ConNombre & { assignments: { competencyId: string }[] })[];
  competencies: { id: string; title: string; grade: number }[];
  children: (ConNombre & { activities: string[] })[];
};
export type Estadisticas = {
  attempts: number;
  correct: number;
  diagnostic: number;
  practice: number;
  verify: number;
  recheck: number;
  missions: number;
  mastered: number;
  comprehension: number;
  operation: number;
  calculation: number;
  insufficient: number;
};
export type Informe = {
  institution: string;
  group: string | null;
  student: string | null;
  studentCount: number;
  totals: Estadisticas;
  recommendation: string;
  students: (Estadisticas & ConNombre)[];
  topics: (Estadisticas & { title: string })[];
};
export type EnviarFormulario = (
  form: FormData,
) => Promise<import('./validacion').Errores>;
