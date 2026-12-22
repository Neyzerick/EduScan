import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  ParseUUIDPipe,
  UseFilters,
  UseGuards,
  HttpCode,
} from '@nestjs/common';
import {
  SesionActual,
  GuardiaSesion,
} from '../identidad/autenticacion.controller';
import type { Sesion } from '../identidad/autenticacion.service';
import { ErroresBaseDatos } from '../datos/errores-datos';
import { ServicioRecuperacion } from './recuperacion.service';
import { RespuestaDto, PistaDto } from './recuperacion.dto';

@Controller('recovery/:diagnosticId')
@UseGuards(GuardiaSesion)
@UseFilters(ErroresBaseDatos)
export class ControladorRecuperacion {
  constructor(private readonly servicio: ServicioRecuperacion) {}
  @Post('start')
  @HttpCode(200)
  iniciar(
    @SesionActual() sesion: Sesion,
    @Param('diagnosticId', ParseUUIDPipe) id: string,
  ) {
    return this.servicio.ejecutar(sesion.user.id, id, { type: 'start' });
  }
  @Get()
  vista(
    @SesionActual() sesion: Sesion,
    @Param('diagnosticId', ParseUUIDPipe) id: string,
  ) {
    return this.servicio.ejecutar(sesion.user.id, id, { type: 'view' });
  }
  @Post('pause')
  @HttpCode(200)
  pausar(
    @SesionActual() sesion: Sesion,
    @Param('diagnosticId', ParseUUIDPipe) id: string,
  ) {
    return this.servicio.ejecutar(sesion.user.id, id, { type: 'pause' });
  }
  @Post('resume')
  @HttpCode(200)
  reanudar(
    @SesionActual() sesion: Sesion,
    @Param('diagnosticId', ParseUUIDPipe) id: string,
  ) {
    return this.servicio.ejecutar(sesion.user.id, id, { type: 'resume' });
  }
  @Post('hints')
  @HttpCode(200)
  pistas(
    @SesionActual() sesion: Sesion,
    @Param('diagnosticId', ParseUUIDPipe) id: string,
    @Body() hint: PistaDto,
  ) {
    return this.servicio.ejecutar(sesion.user.id, id, { type: 'hints', hint });
  }
  @Post('answers')
  @HttpCode(200)
  respuestas(
    @SesionActual() sesion: Sesion,
    @Param('diagnosticId', ParseUUIDPipe) id: string,
    @Body() responder: RespuestaDto,
  ) {
    return this.servicio.ejecutar(sesion.user.id, id, {
      type: 'answers',
      answer: responder,
    });
  }
}
