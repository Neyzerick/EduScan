import { Module, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ModuloSalud } from './salud/salud.module';

import { ModuloDatos } from './datos/datos.module';
import { ModuloIdentidad } from './identidad/identidad.module';

import { ModuloCatalogo } from './catalogo/catalogo.module';
import { ModuloDiagnosticos } from './diagnosticos/diagnosticos.module';
import { ModuloRecuperacion } from './recuperacion/recuperacion.module';
import { ModuloEstudiante } from './estudiante/estudiante.module';
import { ModuloInformes } from './informes/informes.module';
@Module({
  imports: [
    ModuloDatos,
    ModuloSalud,
    ModuloIdentidad,
    ModuloCatalogo,
    ModuloDiagnosticos,
    ModuloRecuperacion,
    ModuloEstudiante,
    ModuloInformes,
  ],
})
class ModuloAplicacion {}

export async function crearAplicacion() {
  const aplicacion = await NestFactory.create(ModuloAplicacion);
  aplicacion.setGlobalPrefix('api/v1');
  aplicacion.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  return aplicacion;
}
