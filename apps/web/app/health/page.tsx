export const dynamic = 'force-dynamic';

async function consultarSalud() {
  try {
    const url = process.env.API_URL ?? 'http://127.0.0.1:3001/api/v1';
    const respuesta = await fetch(url + '/health', {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    const resultado = await respuesta.json();
    if (
      respuesta.ok &&
      resultado.status === 'ok' &&
      resultado.database === 'up'
    )
      return 'API y PostgreSQL conectados';
    if (respuesta.status === 503 && resultado.database === 'down')
      return 'API disponible · PostgreSQL sin conexión';
  } catch {
    // Los detalles de la red interna solo se consultan en el servidor.
  }
  return 'No se pudo verificar la API';
}

export default async function Salud() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 px-6">
      <h1 className="text-4xl font-bold text-blue-950">EduScan</h1>
      <p className="text-sm uppercase tracking-wider text-slate-600">
        Estado del entorno local
      </p>
      <p
        role="status"
        className="rounded-xl border border-slate-200 bg-white p-5"
      >
        {await consultarSalud()}
      </p>
    </main>
  );
}
