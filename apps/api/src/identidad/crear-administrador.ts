import 'dotenv/config';
import { validateOrReject } from 'class-validator';
import { ServicioPrisma } from '../datos/prisma.service';
import { Credenciales, calcularHashClave } from './credenciales';

async function iniciar() {
  const entrada = Object.assign(new Credenciales(), {
    username: process.env.ADMIN_USERNAME,
    password: process.env.ADMIN_PASSWORD,
  });
  await validateOrReject(entrada);
  const prisma = new ServicioPrisma();
  try {
    const hashContrasena = await calcularHashClave(entrada.password);
    await prisma.db.$transaction(
      async (tx) => {
        if (await tx.usuario.findFirst({ where: { platformAdmin: true } }))
          throw new Error();
        await tx.usuario.create({
          data: {
            username: entrada.username,
            passwordHash: hashContrasena,
            platformAdmin: true,
          },
        });
      },
      { isolationLevel: 'Serializable' },
    );
  } finally {
    await prisma.onModuleDestroy();
  }
}
iniciar().catch(() => {
  console.error(
    'No se pudo crear el primer administrador. Verifica configuración, credenciales y existencia previa.',
  );
  process.exitCode = 1;
});
