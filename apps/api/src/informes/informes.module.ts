import { Module } from '@nestjs/common';
import { ModuloIdentidad } from '../identidad/identidad.module';
import { ControladorInformes } from './informes.controller';
import { ServicioInformes } from './informes.service';
@Module({
  imports: [ModuloIdentidad],
  controllers: [ControladorInformes],
  providers: [ServicioInformes],
})
export class ModuloInformes {}
