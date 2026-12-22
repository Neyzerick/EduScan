import {
  Body,
  CanActivate,
  Controller,
  createParamDecorator,
  ExecutionContext,
  Get,
  Header,
  HttpCode,
  Injectable,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Credenciales } from './credenciales';
import { ServicioAutenticacion, type Sesion } from './autenticacion.service';

@Injectable()
export class GuardiaSesion implements CanActivate {
  constructor(private readonly autenticacion: ServicioAutenticacion) {}
  async canActivate(ctx: ExecutionContext) {
    const http = ctx.switchToHttp();
    const req = http.getRequest();
    http.getResponse().setHeader('Cache-Control', 'no-store');
    req.session = await this.autenticacion.autenticar(
      req.headers.authorization,
    );
    return true;
  }
}
export const SesionActual = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): Sesion =>
    ctx.switchToHttp().getRequest().session,
);

@Controller('auth')
export class ControladorAutenticacion {
  constructor(private readonly autenticacion: ServicioAutenticacion) {}
  @Post('login')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  iniciarSesion(@Body() cuerpo: Credenciales) {
    return this.autenticacion.iniciarSesion(cuerpo);
  }
  @UseGuards(GuardiaSesion)
  @Get('me')
  miCuenta(@SesionActual() sesion: Sesion) {
    return sesion.user;
  }
  @UseGuards(GuardiaSesion)
  @Post('logout')
  @HttpCode(204)
  cerrarSesion(@SesionActual() sesion: Sesion) {
    return this.autenticacion.cerrarSesion(sesion.digest);
  }
}
