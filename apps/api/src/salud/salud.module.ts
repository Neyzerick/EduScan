import { Module } from '@nestjs/common';
import { ControladorSalud } from './salud.controller';
import { ServicioSalud } from './salud.service';

@Module({
  controllers: [ControladorSalud],
  providers: [ServicioSalud],
})
export class ModuloSalud {}
