import type { Prisma } from '../generated/prisma/client';

// Coordina la asignación de enunciados entre los diagnósticos y los retos del estudiante.
export async function bloquearEstudiante(
  tx: Prisma.TransactionClient,
  idEstudiante: string,
) {
  await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(2605, hashtext(${idEstudiante}))`;
}
