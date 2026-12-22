import { solicitarApi } from '../../autenticacion';

export async function GET(solicitud: Request) {
  const resultado = await solicitarApi(
    'reports/pdf' + new URL(solicitud.url).search,
    'GET',
  );
  const encabezados = {
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Opciones': 'nosniff',
  };
  if (!resultado.ok)
    return new Response('No se pudo descargar el informe.', {
      status: resultado.status,
      headers: encabezados,
    });
  return new Response(resultado.body, {
    headers: {
      ...encabezados,
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="EduScan.pdf"',
    },
  });
}
