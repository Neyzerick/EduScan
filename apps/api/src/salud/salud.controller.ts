import { Controller, Get, Header, Query } from '@nestjs/common';
import { IsIn, IsOptional } from 'class-validator';
import { ServicioSalud } from './salud.service';

class ConsultaSaludDto {
  @IsOptional()
  @IsIn(['live', 'ready'])
  mode?: 'live' | 'ready';
}

@Controller('health')
export class ControladorSalud {
  constructor(private readonly health: ServicioSalud) {}
  @Get()
  @Header('Cache-Control', 'no-store')
  comprobar(@Query() consulta: ConsultaSaludDto) {
    return this.health.comprobar(consulta.mode === 'live');
  }
}
