import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseFilters,
  UseGuards,
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { GuardiaSesion } from '../identidad/autenticacion.controller';
import type { Sesion } from '../identidad/autenticacion.service';
import { ErroresBaseDatos } from '../datos/errores-datos';
import {
  CompetenciaDto,
  RelacionDto,
  ConsultaGrado,
  VersionDto,
} from './catalogo.dto';
import { ServicioCatalogo } from './catalogo.service';

@Injectable()
class GuardiaEditor implements CanActivate {
  canActivate(contexto: ExecutionContext) {
    return contexto.switchToHttp().getRequest<{ session: Sesion }>().session
      .user.platformAdmin;
  }
}

@Controller('catalog')
@UseGuards(GuardiaSesion)
@UseFilters(ErroresBaseDatos)
export class ControladorCatalogo {
  constructor(private readonly catalogo: ServicioCatalogo) {}
  @Get('competencies')
  listar(@Query() consulta: ConsultaGrado) {
    return this.catalogo.listar(consulta.grade);
  }

  @Post('competencies')
  @UseGuards(GuardiaEditor)
  crear(@Body() datos: CompetenciaDto) {
    return this.catalogo.crear(datos);
  }

  @Get('competencies/:id/prerequisites')
  ordenadas(@Param('id', ParseUUIDPipe) id: string) {
    return this.catalogo.ordenadas(id);
  }

  @Post('competencies/:id/prerequisites')
  @UseGuards(GuardiaEditor)
  vinculo(@Param('id', ParseUUIDPipe) id: string, @Body() datos: RelacionDto) {
    return this.catalogo.vinculo(id, datos.priorId);
  }

  @Delete('competencies/:id/prerequisites/:priorId')
  @UseGuards(GuardiaEditor)
  desvincular(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('priorId', ParseUUIDPipe) priorId: string,
  ) {
    return this.catalogo.desvincular(id, priorId);
  }

  @Get('competencies/:id/questions')
  @UseGuards(GuardiaEditor)
  preguntas(@Param('id', ParseUUIDPipe) id: string) {
    return this.catalogo.preguntas(id);
  }

  @Post('competencies/:id/questions')
  @UseGuards(GuardiaEditor)
  crearPregunta(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() datos: VersionDto,
  ) {
    return this.catalogo.crearPregunta(id, datos);
  }

  @Get('questions/:id/versions')
  @UseGuards(GuardiaEditor)
  historial(@Param('id', ParseUUIDPipe) id: string) {
    return this.catalogo.historial(id);
  }

  @Post('questions/:id/versions')
  @UseGuards(GuardiaEditor)
  anexar(@Param('id', ParseUUIDPipe) id: string, @Body() datos: VersionDto) {
    return this.catalogo.anexar(id, datos);
  }
}
