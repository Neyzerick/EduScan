import { Module } from '@nestjs/common';
import { ModuloIdentidad } from '../identidad/identidad.module';
import { ControladorEstudiante } from './estudiante.controller';
import { ServicioEstudiante } from './estudiante.service';
@Module({
  imports: [ModuloIdentidad],
  controllers: [ControladorEstudiante],
  providers: [ServicioEstudiante],
})
export class ModuloEstudiante {}
