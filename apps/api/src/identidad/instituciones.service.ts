import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ServicioPrisma } from '../datos/prisma.service';
import type { Participante } from './autenticacion.service';
import {
  NombreDto,
  NuevoMiembro,
  FamiliaDto,
  calcularHashClave,
} from './credenciales';
import type { Rol } from '../generated/prisma/client';

function exigirRol(
  participante: Participante,
  id: string,
  ...permitidos: Rol[]
) {
  const rol = participante.memberships.find(
    (m) => m.institutionId === id,
  )?.role;
  if (!rol || !permitidos.includes(rol)) throw new ForbiddenException();
  return rol;
}
const perfil = {
  userId: true,
  role: true,
  user: { select: { username: true } },
} as const;
@Injectable()
export class ServicioInstituciones {
  constructor(private readonly prisma: ServicioPrisma) {}
  private get db() {
    return this.prisma.db;
  }

  listar(participante: Participante) {
    return this.db.institucion.findMany({
      where: participante.platformAdmin
        ? {}
        : { memberships: { some: { userId: participante.id } } },
    });
  }
  crear(participante: Participante, { name: nombre }: NombreDto) {
    if (!participante.platformAdmin) throw new ForbiddenException();
    return this.db.institucion.create({ data: { name: nombre } });
  }
  detalle(participante: Participante, id: string) {
    if (!participante.platformAdmin)
      exigirRol(participante, id, 'ADMIN', 'TEACHER', 'FAMILY', 'STUDENT');
    return this.db.institucion.findUniqueOrThrow({ where: { id } });
  }
  miembros(participante: Participante, idInstitucion: string) {
    exigirRol(participante, idInstitucion, 'ADMIN');
    return this.db.membresia.findMany({
      where: { institutionId: idInstitucion },
      select: perfil,
    });
  }
  async agregarMiembro(
    participante: Participante,
    idInstitucion: string,
    { role: rol, username: nombreUsuario, password: contrasena }: NuevoMiembro,
  ) {
    if (rol === 'ADMIN') {
      if (!participante.platformAdmin) throw new ForbiddenException();
    } else exigirRol(participante, idInstitucion, 'ADMIN');
    const hashContrasena = await calcularHashClave(contrasena);
    return this.db.membresia.create({
      data: {
        role: rol,
        institution: { connect: { id: idInstitucion } },
        user: {
          create: { username: nombreUsuario, passwordHash: hashContrasena },
        },
      },
      select: perfil,
    });
  }
  async retirarMiembro(
    participante: Participante,
    idInstitucion: string,
    idUsuario: string,
  ) {
    if (!participante.platformAdmin)
      exigirRol(participante, idInstitucion, 'ADMIN');
    const condiciones = {
      institutionId: idInstitucion,
      userId: idUsuario,
      role: participante.platformAdmin
        ? ('ADMIN' as const)
        : { not: 'ADMIN' as const },
    };
    return this.db.$transaction(async (tx) => {
      const resultado = await tx.membresia.deleteMany({ where: condiciones });
      if (!resultado.count) throw new NotFoundException();
      await tx.sesion.deleteMany({ where: { userId: idUsuario } });
      return resultado;
    });
  }
  async estudiante(
    participante: Participante,
    idInstitucion: string,
    idUsuario: string,
  ) {
    const rol = exigirRol(
      participante,
      idInstitucion,
      'ADMIN',
      'TEACHER',
      'FAMILY',
      'STUDENT',
    );
    const ambito =
      rol === 'FAMILY'
        ? { guardians: { some: { familyId: participante.id } } }
        : rol === 'TEACHER'
          ? {
              groups: {
                some: {
                  group: { members: { some: { userId: participante.id } } },
                },
              },
            }
          : rol === 'STUDENT'
            ? { user: { id: participante.id } }
            : {};
    return this.db.membresia.findFirstOrThrow({
      where: {
        institutionId: idInstitucion,
        userId: idUsuario,
        role: 'STUDENT',
        ...ambito,
      },
      select: perfil,
    });
  }
  crearGrupo(
    participante: Participante,
    idInstitucion: string,
    { name: nombre }: NombreDto,
  ) {
    exigirRol(participante, idInstitucion, 'ADMIN');
    return this.db.grupoEscolar.create({
      data: { institutionId: idInstitucion, name: nombre },
    });
  }
  private ambitoGrupo(participante: Participante, idInstitucion: string) {
    const rol = exigirRol(participante, idInstitucion, 'ADMIN', 'TEACHER');
    return rol === 'ADMIN'
      ? { institutionId: idInstitucion }
      : {
          institutionId: idInstitucion,
          members: { some: { userId: participante.id } },
        };
  }
  grupos(participante: Participante, idInstitucion: string) {
    return this.db.grupoEscolar.findMany({
      where: this.ambitoGrupo(participante, idInstitucion),
    });
  }
  grupo(participante: Participante, idInstitucion: string, id: string) {
    return this.db.grupoEscolar.findFirstOrThrow({
      where: { ...this.ambitoGrupo(participante, idInstitucion), id },
      include: { members: { select: { member: { select: perfil } } } },
    });
  }
  async asignar(
    participante: Participante,
    idInstitucion: string,
    idGrupo: string,
    idUsuario: string,
  ) {
    exigirRol(participante, idInstitucion, 'ADMIN');
    const miembro = await this.db.membresia.findUniqueOrThrow({
      where: {
        institutionId_userId: {
          institutionId: idInstitucion,
          userId: idUsuario,
        },
      },
    });
    if (!['STUDENT', 'TEACHER'].includes(miembro.role))
      throw new BadRequestException();
    const datos = {
      institutionId: idInstitucion,
      groupId: idGrupo,
      userId: idUsuario,
    };
    return this.db.miembroGrupo.upsert({
      where: { institutionId_groupId_userId: datos },
      create: datos,
      update: {},
    });
  }
  quitarAsignacion(
    participante: Participante,
    idInstitucion: string,
    idGrupo: string,
    idUsuario: string,
  ) {
    exigirRol(participante, idInstitucion, 'ADMIN');
    return this.db.miembroGrupo.delete({
      where: {
        institutionId_groupId_userId: {
          institutionId: idInstitucion,
          groupId: idGrupo,
          userId: idUsuario,
        },
      },
    });
  }
  familias(participante: Participante, idInstitucion: string) {
    const rol = exigirRol(participante, idInstitucion, 'ADMIN', 'FAMILY');
    return this.db.vinculoFamiliar.findMany({
      where: {
        institutionId: idInstitucion,
        ...(rol === 'FAMILY' ? { familyId: participante.id } : {}),
      },
    });
  }
  async vinculo(
    participante: Participante,
    idInstitucion: string,
    { familyId: idFamiliar, studentId: idEstudiante }: FamiliaDto,
  ) {
    exigirRol(participante, idInstitucion, 'ADMIN');
    const cantidad = await this.db.membresia.count({
      where: {
        institutionId: idInstitucion,
        OR: [
          { role: 'FAMILY', userId: idFamiliar },
          { role: 'STUDENT', userId: idEstudiante },
        ],
      },
    });
    if (cantidad !== 2) throw new NotFoundException();
    return this.db.vinculoFamiliar.create({
      data: {
        institutionId: idInstitucion,
        familyId: idFamiliar,
        studentId: idEstudiante,
      },
    });
  }
  desvincular(
    participante: Participante,
    idInstitucion: string,
    idFamiliar: string,
    idEstudiante: string,
  ) {
    exigirRol(participante, idInstitucion, 'ADMIN');
    return this.db.vinculoFamiliar.delete({
      where: {
        institutionId_familyId_studentId: {
          institutionId: idInstitucion,
          familyId: idFamiliar,
          studentId: idEstudiante,
        },
      },
    });
  }
}
