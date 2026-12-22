import 'dotenv/config';
import { crearAplicacion } from './app';

async function iniciar() {
  const aplicacion = await crearAplicacion();
  aplicacion.enableShutdownHooks();
  await aplicacion.listen(Number(process.env.API_PORT ?? 3001), '127.0.0.1');
}
void iniciar();
