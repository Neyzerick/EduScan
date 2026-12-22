import { Module } from '@nestjs/common';
import { ModuloIdentidad } from '../identidad/identidad.module';
import { ModuloCatalogo } from '../catalogo/catalogo.module';
import { ControladorRecuperacion } from './recuperacion.controller';
import { ServicioRecuperacion } from './recuperacion.service';
@Module({
  imports: [ModuloIdentidad, ModuloCatalogo],
  controllers: [ControladorRecuperacion],
  providers: [ServicioRecuperacion],
})
export class ModuloRecuperacion {}
