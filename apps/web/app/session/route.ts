import { NextRequest, NextResponse } from 'next/server';
import { solicitarConSesion, nombreCookie } from '../autenticacion';

function redirect(location = '/') {
  return new NextResponse(null, {
    status: 303,
    headers: { location, 'Cache-Control': 'no-store' },
  });
}
export async function POST(req: NextRequest) {
  const origen = req.headers.get('origin');
  if (
    !origen ||
    origen !== req.nextUrl.protocol + '//' + req.headers.get('host')
  )
    return new Response(null, { status: 403 });
  const datos = await req.formData();
  if (datos.get('action') === 'logout') {
    const resultado = await solicitarConSesion('logout');
    if (!resultado.ok && resultado.status !== 401)
      return redirect('/?error=logout');
    const respuesta = redirect();
    respuesta.cookies.delete(nombreCookie);
    return respuesta;
  }
  const resultado = await solicitarConSesion('login', {
    username: datos.get('username'),
    password: datos.get('password'),
  });
  if (!resultado.ok)
    return redirect(
      resultado.status === 429
        ? '/?error=limit'
        : resultado.status >= 500
          ? '/?error=offline'
          : '/?error=login',
    );
  const { token, expiresIn } = await resultado.json();
  const respuesta = redirect();
  respuesta.cookies.set(nombreCookie, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: req.nextUrl.protocol === 'https:',
    path: '/',
    maxAge: expiresIn,
  });
  return respuesta;
}
