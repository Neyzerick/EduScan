import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  ParseUUIDPipe,
  UseGuards,
  UseFilters,
} from '@nestjs/common';
import { ErroresBaseDatos } from '../datos/errores-datos';
import { SesionActual, GuardiaSesion } from './autenticacion.controller';
import type { Sesion } from './autenticacion.service';
import { ServicioInstituciones } from './instituciones.service';
import { NombreDto, NuevoMiembro, FamiliaDto } from './credenciales';

@Controller('institutions')
@UseGuards(GuardiaSesion)
@UseFilters(ErroresBaseDatos)
export class ControladorInstituciones {
  constructor(private readonly servicio: ServicioInstituciones) {}
  @Get('')
  listar(@SesionActual() sesion: Sesion) {
    return this.servicio.listar(sesion.user);
  }
  @Post('')
  crear(@SesionActual() sesion: Sesion, @Body() cuerpo: NombreDto) {
    return this.servicio.crear(sesion.user, cuerpo);
  }
  @Get(':institutionId')
  detalle(
    @SesionActual() sesion: Sesion,
    @Param('institutionId', ParseUUIDPipe) idInstitucion: string,
  ) {
    return this.servicio.detalle(sesion.user, idInstitucion);
  }
  @Get(':institutionId/members')
  miembros(
    @SesionActual() sesion: Sesion,
    @Param('institutionId', ParseUUIDPipe) idInstitucion: string,
  ) {
    return this.servicio.miembros(sesion.user, idInstitucion);
  }
  @Post(':institutionId/members')
  agregarMiembro(
    @SesionActual() sesion: Sesion,
    @Param('institutionId', ParseUUIDPipe) idInstitucion: string,
    @Body() cuerpo: NuevoMiembro,
  ) {
    return this.servicio.agregarMiembro(sesion.user, idInstitucion, cuerpo);
  }
  @Delete(':institutionId/members/:userId')
  retirarMiembro(
    @SesionActual() sesion: Sesion,
    @Param('institutionId', ParseUUIDPipe) idInstitucion: string,
    @Param('userId', ParseUUIDPipe) idUsuario: string,
  ) {
    return this.servicio.retirarMiembro(sesion.user, idInstitucion, idUsuario);
  }
  @Get(':institutionId/students/:studentId')
  estudiante(
    @SesionActual() sesion: Sesion,
    @Param('institutionId', ParseUUIDPipe) idInstitucion: string,
    @Param('studentId', ParseUUIDPipe) idEstudiante: string,
  ) {
    return this.servicio.estudiante(sesion.user, idInstitucion, idEstudiante);
  }
  @Post(':institutionId/groups')
  crearGrupo(
    @SesionActual() sesion: Sesion,
    @Param('institutionId', ParseUUIDPipe) idInstitucion: string,
    @Body() cuerpo: NombreDto,
  ) {
    return this.servicio.crearGrupo(sesion.user, idInstitucion, cuerpo);
  }
  @Get(':institutionId/groups')
  grupos(
    @SesionActual() sesion: Sesion,
    @Param('institutionId', ParseUUIDPipe) idInstitucion: string,
  ) {
    return this.servicio.grupos(sesion.user, idInstitucion);
  }
  @Get(':institutionId/groups/:groupId')
  grupo(
    @SesionActual() sesion: Sesion,
    @Param('institutionId', ParseUUIDPipe) idInstitucion: string,
    @Param('groupId', ParseUUIDPipe) idGrupo: string,
  ) {
    return this.servicio.grupo(sesion.user, idInstitucion, idGrupo);
  }
  @Put(':institutionId/groups/:groupId/members/:userId')
  asignar(
    @SesionActual() sesion: Sesion,
    @Param('institutionId', ParseUUIDPipe) idInstitucion: string,
    @Param('groupId', ParseUUIDPipe) idGrupo: string,
    @Param('userId', ParseUUIDPipe) idUsuario: string,
  ) {
    return this.servicio.asignar(
      sesion.user,
      idInstitucion,
      idGrupo,
      idUsuario,
    );
  }
  @Delete(':institutionId/groups/:groupId/members/:userId')
  quitarAsignacion(
    @SesionActual() sesion: Sesion,
    @Param('institutionId', ParseUUIDPipe) idInstitucion: string,
    @Param('groupId', ParseUUIDPipe) idGrupo: string,
    @Param('userId', ParseUUIDPipe) idUsuario: string,
  ) {
    return this.servicio.quitarAsignacion(
      sesion.user,
      idInstitucion,
      idGrupo,
      idUsuario,
    );
  }
  @Post(':institutionId/families')
  vinculo(
    @SesionActual() sesion: Sesion,
    @Param('institutionId', ParseUUIDPipe) idInstitucion: string,
    @Body() cuerpo: FamiliaDto,
  ) {
    return this.servicio.vinculo(sesion.user, idInstitucion, cuerpo);
  }
  @Delete(':institutionId/families/:familyId/:studentId')
  desvincular(
    @SesionActual() sesion: Sesion,
    @Param('institutionId', ParseUUIDPipe) idInstitucion: string,
    @Param('familyId', ParseUUIDPipe) idFamiliar: string,
    @Param('studentId', ParseUUIDPipe) idEstudiante: string,
  ) {
    return this.servicio.desvincular(
      sesion.user,
      idInstitucion,
      idFamiliar,
      idEstudiante,
    );
  }
  @Get(':institutionId/families')
  familias(
    @SesionActual() sesion: Sesion,
    @Param('institutionId', ParseUUIDPipe) idInstitucion: string,
  ) {
    return this.servicio.familias(sesion.user, idInstitucion);
  }
}
