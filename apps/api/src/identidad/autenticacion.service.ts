import {
  Injectable,
  UnauthorizedException,
  HttpException,
} from '@nestjs/common';
import { randomBytes, createHash } from 'node:crypto';
import { ServicioPrisma } from '../datos/prisma.service';
import { Credenciales, verificar } from './credenciales';

const resumenToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');
const duracion = 8 * 60 * 60;
@Injectable()
export class ServicioAutenticacion {
  constructor(private readonly prisma: ServicioPrisma) {}
  private intentos = new Map<string, number[]>();
  private activos = 0;

  async iniciarSesion({
    username: nombreUsuario,
    password: contrasena,
  }: Credenciales) {
    const ahora = Date.now();
    for (const [nombre, tiempos] of this.intentos) {
      if (tiempos[tiempos.length - 1] <= ahora - 60000)
        this.intentos.delete(nombre);
    }
    const recientes = (this.intentos.get(nombreUsuario) ?? []).filter(
      (tiempo) => tiempo > ahora - 60000,
    );
    if (recientes.length >= 5 || this.activos >= 3)
      throw new HttpException('Intenta más tarde', 429);
    this.intentos.set(nombreUsuario, [...recientes, ahora]);
    this.activos++;
    try {
      const db = this.prisma.db;
      const usuario = await db.usuario.findUnique({
        where: { username: nombreUsuario },
        include: { _count: { select: { memberships: true } } },
      });
      const valido = await verificar(contrasena, usuario?.passwordHash);
      if (
        !usuario ||
        !valido ||
        (!usuario.platformAdmin && !usuario._count.memberships)
      )
        throw new UnauthorizedException();
      this.intentos.delete(nombreUsuario);
      const token = randomBytes(32).toString('hex');
      await db.sesion.deleteMany({
        where: { expiresAt: { lte: new Date() } },
      });
      await db.sesion.create({
        data: {
          digest: resumenToken(token),
          userId: usuario.id,
          expiresAt: new Date(Date.now() + duracion * 1000),
        },
      });
      return { token, expiresIn: duracion };
    } finally {
      this.activos--;
    }
  }

  async autenticar(encabezado?: string) {
    const token = encabezado?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    if (!token) throw new UnauthorizedException();
    const sesion = await this.prisma.db.sesion.findFirst({
      where: { digest: resumenToken(token), expiresAt: { gt: new Date() } },
      select: {
        digest: true,
        user: {
          select: {
            id: true,
            username: true,
            platformAdmin: true,
            memberships: {
              select: {
                institutionId: true,
                role: true,
                institution: { select: { name: true } },
              },
            },
          },
        },
      },
    });
    if (!sesion) throw new UnauthorizedException();
    return sesion;
  }
  async cerrarSesion(resumenToken: string) {
    await this.prisma.db.sesion.deleteMany({ where: { digest: resumenToken } });
  }
}
export type Sesion = Awaited<ReturnType<ServicioAutenticacion['autenticar']>>;
export type Participante = Sesion['user'];
