import { Catch, ExceptionFilter, ArgumentsHost } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
@Catch(Prisma.PrismaClientKnownRequestError)
export class ErroresBaseDatos implements ExceptionFilter {
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const estado =
      error.code === 'P2002'
        ? 409
        : error.code === 'P2003' || error.code === 'P2025'
          ? 404
          : 500;
    host
      .switchToHttp()
      .getResponse()
      .status(estado)
      .json({ statusCode: estado });
  }
}
