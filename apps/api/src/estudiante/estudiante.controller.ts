import {
  Controller,
  Get,
  Post,
  Param,
  ParseUUIDPipe,
  UseGuards,
  Body,
  HttpCode,
  UseFilters,
} from '@nestjs/common';
import { IsInt, Min, Max } from 'class-validator';
import {
  GuardiaSesion,
  SesionActual,
} from '../identidad/autenticacion.controller';
import type { Sesion } from '../identidad/autenticacion.service';
import { ServicioEstudiante } from './estudiante.service';
import { ErroresBaseDatos } from '../datos/errores-datos';

class RespuestaMision {
  @IsInt() @Min(0) @Max(100000) answer!: number;
}

@Controller('student/:institutionId')
@UseGuards(GuardiaSesion)
@UseFilters(ErroresBaseDatos)
export class ControladorEstudiante {
  constructor(private readonly servicio: ServicioEstudiante) {}
  @Get()
  resumen(
    @SesionActual() sesion: Sesion,
    @Param('institutionId', ParseUUIDPipe) idInstitucion: string,
  ) {
    return this.servicio.resumen(sesion.user, idInstitucion);
  }
  @Post('quests/:questId')
  @HttpCode(200)
  enviar(
    @SesionActual() sesion: Sesion,
    @Param('institutionId', ParseUUIDPipe) idInstitucion: string,
    @Param('questId') idMision: string,
    @Body() cuerpo: RespuestaMision,
  ) {
    return this.servicio.enviar(
      sesion.user,
      idInstitucion,
      idMision,
      cuerpo.answer,
    );
  }
}
