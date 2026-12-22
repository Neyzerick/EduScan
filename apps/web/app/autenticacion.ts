import { cookies } from 'next/headers';

export const nombreCookie = 'eduscan_session';
export async function solicitarConSesion(
  accion: 'login' | 'logout' | 'me',
  cuerpo?: object,
) {
  return solicitarApi(
    'auth/' + accion,
    accion === 'me' ? 'GET' : 'POST',
    cuerpo,
  );
}
export async function solicitarApi(
  path: string,
  method: 'GET' | 'POST' | 'PUT',
  cuerpo?: object,
) {
  const token = (await cookies()).get(nombreCookie)?.value;
  if (path !== 'auth/login' && !token)
    return new Response(null, { status: 401 });
  const url = process.env.API_URL ?? 'http://127.0.0.1:3001/api/v1';
  try {
    return await fetch(url + '/' + path, {
      method,
      cache: 'no-store',
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        ...(token && path !== 'auth/login'
          ? { authorization: 'Bearer ' + token }
          : {}),
      },
      body: JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
