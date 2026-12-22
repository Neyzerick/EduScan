import { Module } from '@nestjs/common';
import { ModuloIdentidad } from '../identidad/identidad.module';
import { ControladorDiagnosticos } from './diagnosticos.controller';
import { ServicioDiagnosticos } from './diagnosticos.service';
@Module({
  imports: [ModuloIdentidad],
  controllers: [ControladorDiagnosticos],
  providers: [ServicioDiagnosticos],
})
export class ModuloDiagnosticos {}
