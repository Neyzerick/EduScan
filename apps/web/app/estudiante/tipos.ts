export type Competencia = {
  id: string;
  grade: number;
  title: string;
  objective: string;
  prerequisites: string[];
  ready: boolean;
  mastered: boolean;
  assigned: boolean;
};
export type Mision = {
  id: string;
  title: string;
  badge: string;
  unit: string;
  prompt: string;
  completedAt: string | null;
};
export type Sesion = {
  id: string;
  competencyId: string;
  createdAt: string;
  state: string;
  problems: number;
  recovery: string | null;
};
export type Resumen = {
  catalog: Competencia[];
  quests: Mision[];
  sessions: Sesion[];
};
type Comprobacion = {
  instruction: string;
  options: string[];
  step: string;
  area: string;
};
export type Diagnostico = {
  id: string;
  state: string;
  number: number;
  reason: string;
  blockCount: number;
  limitItems: number;
  competencyId: string;
  next: null | (Comprobacion & { prompt: string });
  decision?: { finding: string };
};
export type Ruta = {
  diagnosticId: string;
  state: string;
  reason: string;
  threshold: number;
  nodes: { competency: { title: string }; streak: number; mastered: boolean }[];
  task: null | {
    id: string;
    mode: 'PRACTICE' | 'VERIFY' | 'RECHECK';
    prompt: string;
    hints?: { level: number; text: string }[];
    checks?: Comprobacion[];
  };
};
export type Enviar = (suffix: string, cuerpo?: object) => void;
