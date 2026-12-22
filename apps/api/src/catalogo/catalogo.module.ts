import { Module } from '@nestjs/common';
import { ModuloIdentidad } from '../identidad/identidad.module';
import { ControladorCatalogo } from './catalogo.controller';
import { ServicioCatalogo } from './catalogo.service';
@Module({
  imports: [ModuloIdentidad],
  controllers: [ControladorCatalogo],
  providers: [ServicioCatalogo],
  exports: [ServicioCatalogo],
})
export class ModuloCatalogo {}
