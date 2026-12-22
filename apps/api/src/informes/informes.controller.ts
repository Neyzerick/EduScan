import {
  Controller,
  Get,
  Post,
  UseGuards,
  UseFilters,
  Query,
  Param,
  Body,
  ParseUUIDPipe,
  StreamableFile,
} from '@nestjs/common';
import {
  GuardiaSesion,
  SesionActual,
} from '../identidad/autenticacion.controller';
import type { Sesion } from '../identidad/autenticacion.service';
import { ErroresBaseDatos } from '../datos/errores-datos';
import { ServicioInformes } from './informes.service';
import { Actividad, Asignacion, Filtros } from './informes.dto';
import { generarInformePdf } from './pdf';

@Controller('reports')
@UseGuards(GuardiaSesion)
@UseFilters(ErroresBaseDatos)
export class ControladorInformes {
  constructor(private readonly informes: ServicioInformes) {}
  @Get('scope/:institutionId')
  ambito(
    @SesionActual() s: Sesion,
    @Param('institutionId', ParseUUIDPipe) id: string,
  ) {
    return this.informes.ambito(s.user, id);
  }
  @Get()
  vista(@SesionActual() s: Sesion, @Query() filtros: Filtros) {
    return this.informes.informe(s.user, filtros);
  }
  @Get('pdf')
  async descargar(@SesionActual() s: Sesion, @Query() filtros: Filtros) {
    const informe = await this.informes.informe(s.user, filtros, true);
    return new StreamableFile(await generarInformePdf(informe), {
      type: 'application/pdf',
      disposition: 'attachment; filename="EduScan.pdf"',
    });
  }
  @Post(':institutionId/assignments')
  asignar(
    @SesionActual() s: Sesion,
    @Param('institutionId', ParseUUIDPipe) id: string,
    @Body() datos: Asignacion,
  ) {
    return this.informes.asignar(s.user, id, datos);
  }
  @Post(':institutionId/activities')
  actividad(
    @SesionActual() s: Sesion,
    @Param('institutionId', ParseUUIDPipe) id: string,
    @Body() datos: Actividad,
  ) {
    return this.informes.completar(s.user, id, datos);
  }
}
