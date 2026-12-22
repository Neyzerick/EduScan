import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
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
import { RespuestaDto, InicioDto } from './diagnostico.dto';
import { ServicioDiagnosticos } from './diagnosticos.service';

@Controller('diagnostics')
@UseGuards(GuardiaSesion)
@UseFilters(ErroresBaseDatos)
export class ControladorDiagnosticos {
  constructor(private readonly servicio: ServicioDiagnosticos) {}
  @Post()
  iniciar(@SesionActual() sesion: Sesion, @Body() cuerpo: InicioDto) {
    return this.servicio.iniciar(sesion.user, cuerpo);
  }
  @Get()
  listar(@SesionActual() sesion: Sesion) {
    return this.servicio.listar(sesion.user);
  }
  @Get(':id')
  actual(
    @SesionActual() sesion: Sesion,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.servicio.ejecutar(sesion.user, id, 'view');
  }
  @Post(':id/pause')
  @HttpCode(200)
  pausar(
    @SesionActual() sesion: Sesion,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.servicio.ejecutar(sesion.user, id, 'pause');
  }
  @Post(':id/resume')
  @HttpCode(200)
  reanudar(
    @SesionActual() sesion: Sesion,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.servicio.ejecutar(sesion.user, id, 'resume');
  }
  @Post(':id/answers')
  @HttpCode(200)
  responder(
    @SesionActual() sesion: Sesion,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() cuerpo: RespuestaDto,
  ) {
    return this.servicio.ejecutar(sesion.user, id, 'answer', cuerpo);
  }
}
