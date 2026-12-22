import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ServicioPrisma } from '../datos/prisma.service';

@Injectable()
export class ServicioSalud {
  constructor(private readonly db: ServicioPrisma) {}
  async comprobar(liveOnly: boolean) {
    if (liveOnly) return { status: 'ok' };
    if (!(await this.db.comprobarConexion()))
      throw new ServiceUnavailableException({
        status: 'degraded',
        database: 'down',
      });
    return { status: 'ok', database: 'up' };
  }
}
