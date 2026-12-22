import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { Transform } from 'class-transformer';
import { Matches, IsString, Length, IsEnum, IsUUID } from 'class-validator';
import { Rol } from '../generated/prisma/client';

export class Credenciales {
  @Matches(/^[a-z0-9][a-z0-9._-]{2,39}$/, {
    message:
      'El usuario debe tener entre 3 y 40 caracteres y empezar con una minúscula o un número. También se admiten punto, guion y guion bajo.',
  })
  username!: string;
  @IsString()
  @Length(12, 128, {
    message: 'La contraseña debe tener entre 12 y 128 caracteres.',
  })
  @Matches(/\S/, { message: 'La contraseña no puede contener solo espacios.' })
  password!: string;
}
export class NuevoMiembro extends Credenciales {
  @IsEnum(Rol) role!: Rol;
}
export class NombreDto {
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.normalize('NFC').replace(/ +/g, ' ').trim()
      : value,
  )
  @IsString()
  @Length(2, 80, { message: 'El nombre debe tener entre 2 y 80 caracteres.' })
  @Matches(/^(?=.*[\p{L}\p{N}])[^\p{C}\p{Zl}\p{Zp}<>]+$/u, {
    message:
      'El nombre debe incluir letras o números y ocupar una sola línea, sin < ni >.',
  })
  name!: string;
}
export class FamiliaDto {
  @IsUUID() familyId!: string;
  @IsUUID() studentId!: string;
}

function derivar(contrasena: string, sal: string) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(
      contrasena,
      sal,
      64,
      { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 },
      (err, clave) => (err ? reject(err) : resolve(clave)),
    ),
  );
}
export async function calcularHashClave(contrasena: string) {
  const sal = randomBytes(16).toString('hex');
  return sal + ':' + (await derivar(contrasena, sal)).toString('hex');
}
export async function verificar(contrasena: string, resumenClave?: string) {
  const [sal, clave] = (resumenClave ?? 'missing:').split(':');
  const obtenido = await derivar(contrasena, sal);
  const esperado = Buffer.from(clave, 'hex');
  return (
    obtenido.length === esperado.length && timingSafeEqual(obtenido, esperado)
  );
}
