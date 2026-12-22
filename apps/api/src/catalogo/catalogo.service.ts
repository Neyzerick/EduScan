import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ServicioPrisma } from '../datos/prisma.service';
import { Prisma } from '../generated/prisma/client';
import { CompetenciaDto, VersionDto } from './catalogo.dto';
import { pasos } from './rubrica';

const conVariantes = { variants: { orderBy: { position: 'asc' } } } as const;
function revision(datos: VersionDto, version: number) {
  const { variants, ...campos } = datos;
  return {
    ...campos,
    version,
    variants: {
      create: variants.map(({ rubric: rubrica, ...variante }, posicion) => {
        if (!rubrica) return { ...variante, position: posicion };
        if (
          pasos.some(
            (clave) => rubrica[clave].correct >= rubrica[clave].options.length,
          ) ||
          rubrica.calculation.options[rubrica.calculation.correct] !==
            variante.solution
        )
          throw new BadRequestException(
            'Revisa las opciones y la solución de la rúbrica',
          );
        return {
          ...variante,
          position: posicion,
          rubric: Object.fromEntries(
            pasos.map((clave) => [clave, { ...rubrica[clave] }]),
          ),
        };
      }),
    },
  };
}

@Injectable()
export class ServicioCatalogo {
  constructor(private readonly prisma: ServicioPrisma) {}
  private get db() {
    return this.prisma.db;
  }

  listar(grado?: string) {
    return this.db.competencia.findMany({
      where: grado ? { grade: Number(grado) } : {},
      orderBy: { code: 'asc' },
      include: {
        prerequisites: {
          select: { priorId: true },
          orderBy: { priorId: 'asc' },
        },
      },
    });
  }
  crear(datos: CompetenciaDto) {
    return this.db.competencia.create({ data: datos });
  }

  async vinculo(dependentId: string, priorId: string) {
    if (dependentId === priorId)
      throw new BadRequestException(
        'Una competencia no puede depender de sí misma',
      );
    try {
      return await this.db.prerrequisito.create({
        data: { dependentId, priorId },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2039' &&
        error.message.includes('prerequisite_cycle')
      )
        throw new ConflictException('El enlace crea un ciclo');
      throw error;
    }
  }
  desvincular(dependentId: string, priorId: string) {
    return this.db.prerrequisito.delete({
      where: { priorId_dependentId: { priorId, dependentId } },
    });
  }

  async ordenadas(id: string, tx: Prisma.TransactionClient = this.db) {
    // UNION visita cada competencia previa una vez aunque coincidan varias rutas.
    const nodos = await tx.$queryRaw<
      {
        id: string;
        code: string;
        title: string;
        grade: number;
        objective: string;
        parents: string[];
      }[]
    >`
 WITH RECURSIVE ancestors(id) AS (
 SELECT ${id}::uuid
 UNION
 SELECT p.previa_id FROM prerrequisitos p JOIN ancestors a ON a.id=p.dependiente_id
 )
 SELECT c.id,c.codigo AS code,c.titulo AS title,c.grado AS grade,c.objetivo AS objective, ARRAY(SELECT p.previa_id FROM prerrequisitos p WHERE p.dependiente_id=c.id) AS parents
 FROM ancestors a JOIN competencias c ON c.id=a.id ORDER BY c.codigo COLLATE "C"`;
    if (!nodos.length) throw new NotFoundException();
    const vistos = new Set<string>();
    const resultado = [];
    while (vistos.size < nodos.length) {
      const siguiente = nodos.find(
        (nodo) =>
          !vistos.has(nodo.id) &&
          nodo.parents.every((parent) => vistos.has(parent)),
      );
      if (!siguiente) throw new ConflictException('Grafo inconsistente');
      vistos.add(siguiente.id);
      if (siguiente.id !== id)
        resultado.push({
          id: siguiente.id,
          code: siguiente.code,
          title: siguiente.title,
          grade: siguiente.grade,
          objective: siguiente.objective,
        });
    }
    return resultado;
  }

  crearPregunta(idCompetencia: string, datos: VersionDto) {
    return this.db.pregunta.create({
      data: {
        competencyId: idCompetencia,
        versions: { create: revision(datos, 1) },
      },
      include: { versions: { include: conVariantes } },
    });
  }
  async preguntas(idCompetencia: string) {
    const fila = await this.db.competencia.findUniqueOrThrow({
      where: { id: idCompetencia },
      select: {
        questions: {
          orderBy: { id: 'asc' },
          include: {
            versions: {
              orderBy: { version: 'desc' },
              take: 1,
              include: conVariantes,
            },
          },
        },
      },
    });
    return fila.questions;
  }
  historial(id: string) {
    return this.db.pregunta.findUniqueOrThrow({
      where: { id },
      include: {
        versions: { orderBy: { version: 'desc' }, include: conVariantes },
      },
    });
  }
  anexar(idPregunta: string, datos: VersionDto) {
    return this.db.$transaction(async (tx) => {
      const bloqueados =
        (await tx.$queryRaw`SELECT id FROM preguntas WHERE id=${idPregunta}::uuid FOR UPDATE`) as {
          id: string;
        }[];
      if (!bloqueados.length) throw new NotFoundException();
      const ultimo = await tx.versionPregunta.findFirstOrThrow({
        where: { questionId: idPregunta },
        orderBy: { version: 'desc' },
        select: { version: true },
      });
      return tx.versionPregunta.create({
        data: {
          questionId: idPregunta,
          ...revision(datos, ultimo.version + 1),
        },
        include: conVariantes,
      });
    });
  }
}
