'use server';
import { solicitarApi } from '../autenticacion';

const permitidos =
  /^(student\/[a-f0-9-]{36}(?:\/quests\/[a-z]+)?|diagnostics(?:\/[a-f0-9-]{36}(?:\/(?:answers|pause|resume))?)?|recovery\/[a-f0-9-]{36}(?:\/(?:start|answers|hints|resume|pause))?)$/;
export async function aprender(path: string, cuerpo?: object) {
  if (typeof path !== 'string' || !permitidos.test(path))
    return { status: 400, data: null };
  const respuesta = await solicitarApi(path, cuerpo ? 'POST' : 'GET', cuerpo);
  return {
    status: respuesta.status,
    data: respuesta.ok ? await respuesta.json() : null,
  };
}
