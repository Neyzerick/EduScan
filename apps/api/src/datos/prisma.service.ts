import {
  Injectable,
  OnModuleDestroy,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

@Injectable()
export class ServicioPrisma implements OnModuleDestroy {
  private readonly cliente = process.env.DATABASE_URL
    ? new PrismaClient({
        adapter: new PrismaPg({
          connectionString: process.env.DATABASE_URL,
          connectionTimeoutMillis: 2000,
          query_timeout: 2000,
        }),
      })
    : undefined;

  get db() {
    if (!this.cliente) throw new ServiceUnavailableException();
    return this.cliente;
  }
  async comprobarConexion() {
    if (!this.cliente) return false;
    try {
      const [fila] = await this.cliente.$queryRaw<
        { ok: number }[]
      >`SELECT 1 AS ok`;
      return fila?.ok === 1;
    } catch {
      return false;
    }
  }
  async onModuleDestroy() {
    await this.cliente?.$disconnect();
  }
}
