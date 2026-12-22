import { Module } from '@nestjs/common';
import {
  ControladorAutenticacion,
  GuardiaSesion,
} from './autenticacion.controller';
import { ServicioAutenticacion } from './autenticacion.service';
import { ControladorInstituciones } from './instituciones.controller';
import { ServicioInstituciones } from './instituciones.service';

@Module({
  controllers: [ControladorAutenticacion, ControladorInstituciones],
  providers: [ServicioAutenticacion, GuardiaSesion, ServicioInstituciones],
  exports: [ServicioAutenticacion, GuardiaSesion],
})
export class ModuloIdentidad {}
