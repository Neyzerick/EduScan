'use server';
import { revalidatePath } from 'next/cache';
import type { Errores } from './validacion';
import { solicitarApi } from '../autenticacion';

export async function guardar(datos: FormData): Promise<Errores> {
  const campos = Object.fromEntries(datos);
  const formatoId = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
  const id = (k: string) => {
    const valor = campos[k];
    if (typeof valor !== 'string' || !formatoId.test(valor))
      throw new Error('Identificador inválido');
    return valor;
  };
  const {
    name: nombre,
    username: nombreUsuario,
    password: contrasena,
    role: rol,
    activity: actividad,
  } = campos;
  const colegio = () => 'institutions/' + id('institutionId');
  const post = (path: string, cuerpo: object) =>
    solicitarApi(path, 'POST', cuerpo);
  const enviar = () => {
    switch (campos.action) {
      case 'institution':
        return post('institutions', { name: nombre });
      case 'member':
        return post(colegio() + '/members', {
          username: nombreUsuario,
          password: contrasena,
          role: rol,
        });
      case 'group':
        return post(colegio() + '/groups', { name: nombre });
      case 'join':
        return solicitarApi(
          colegio() + '/groups/' + id('groupId') + '/members/' + id('userId'),
          'PUT',
        );
      case 'family':
        return post(colegio() + '/families', {
          familyId: id('familyId'),
          studentId: id('studentId'),
        });
      case 'assignment':
        return post('reports/' + id('institutionId') + '/assignments', {
          groupId: id('groupId'),
          competencyId: id('competencyId'),
        });
      case 'activity':
        return post('reports/' + id('institutionId') + '/activities', {
          studentId: id('studentId'),
          activity: actividad,
        });
      default:
        return null;
    }
  };
  let resultado;
  try {
    resultado = await enviar();
  } catch {
    return {
      general: 'Selección inválida. Actualiza la página y vuelve a elegir.',
    };
  }
  if (resultado?.ok) {
    revalidatePath('/');
    return {};
  }
  switch (resultado?.status) {
    case 409:
      if (campos.action === 'member')
        return { username: 'Ese usuario ya existe. Elige otro.' };
      if (campos.action === 'group')
        return {
          name: 'Ya existe un grupo con ese nombre en esta institución.',
        };
      if (campos.action === 'family')
        return { studentId: 'Este vínculo familiar ya existe.' };
      return { general: 'El registro ya existe.' };
    case 401:
      return { general: 'Tu sesión venció. Vuelve a ingresar.' };
    case 403:
      return { general: 'No tienes permiso para realizar esta acción.' };
    case 404:
      return {
        general: 'La selección ya no está disponible. Actualiza la página.',
      };
    case 400:
      return { general: 'Revisa los datos y las opciones seleccionadas.' };
    default:
      return {
        general:
          'No se pudo guardar. Comprueba la conexión e inténtalo de nuevo.',
      };
  }
}
