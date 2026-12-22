import { solicitarConSesion } from './autenticacion';
import { Estudiante } from './estudiante/estudiante';
import { aprender } from './estudiante/acciones';
import { Portal } from './portal/portal';

const roles = {
  ADMIN: 'Administrador institucional',
  TEACHER: 'Profesor o tutor',
  FAMILY: 'Familiar',
  STUDENT: 'Estudiante',
};
export type Account = {
  username: string;
  platformAdmin: boolean;
  memberships: {
    institutionId: string;
    role: keyof typeof roles;
    institution: { name: string };
  }[];
};
const errores = {
  login: 'Revisa tu usuario y contraseña.',
  limit: 'Espera un minuto antes de volver a intentarlo.',
  offline: 'No pudimos verificar tu sesión. Inténtalo de nuevo.',
  logout: 'No pudimos cerrar la sesión. Vuelve a intentarlo.',
};

export default async function Inicio({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const [resultado, params] = await Promise.all([
    solicitarConSesion('me'),
    searchParams,
  ]);
  const cuenta: Account | null = resultado.ok ? await resultado.json() : null;
  if (
    cuenta &&
    (cuenta.platformAdmin ||
      cuenta.memberships.some((m) => m.role !== 'STUDENT'))
  ) {
    return <Portal account={cuenta} params={params} />;
  }
  const colegios = cuenta?.memberships
    .filter((m) => m.role === 'STUDENT')
    .map((m) => ({ id: m.institutionId, name: m.institution.name }));
  if (cuenta && colegios?.length) {
    const inicial = await aprender('student/' + colegios[0].id);
    return (
      <Estudiante
        key={cuenta.username}
        username={cuenta.username}
        schools={colegios}
        initial={inicial.data ?? null}
        logoutError={params.error === 'logout'}
      />
    );
  }
  const error = resultado.status >= 500 ? 'offline' : params.error;
  const boton =
    'mt-3 w-full rounded-xl bg-[#102f57] px-6 py-3 font-bold text-white hover:bg-teal-800 focus-visible:outline-4 focus-visible:outline-teal-500';
  const campo =
    'mt-2 block w-full rounded-xl border border-slate-400 px-4 py-3 font-normal focus:outline-2 focus:outline-teal-600';
  return (
    <main className="grid min-h-dvh bg-white text-[#102f57] md:grid-cols-2">
      <section className="relative flex flex-col justify-center overflow-hidden bg-[#102f57] px-8 py-8 text-white md:p-[12%]">
        <p className="text-3xl font-bold tracking-tight">
          Edu<span className="text-teal-300">Scan</span>
        </p>
        <svg
          aria-hidden="true"
          viewBox="0 0 360 245"
          className="my-12 hidden w-full max-w-lg md:block"
        >
          <defs>
            <pattern
              id="grid"
              width="18"
              height="18"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1" fill="#6685a3" />
            </pattern>
          </defs>
          <rect width="360" height="245" fill="url(#grid)" />
          <g transform="translate(24 36) rotate(-8 90 90)">
            <circle cx="90" cy="90" r="84" fill="#48dbc6" />
            <path d="M90 90V6A84 84 0 0 1 174 90Z" fill="#102f57" />
            <path d="M102 78V-6A84 84 0 0 1 186 78Z" fill="#ffc966" />
            <path
              d="M6 90H90V174"
              fill="none"
              stroke="#102f57"
              strokeWidth="5"
            />
          </g>
          <g fill="white" fontSize="54" fontWeight="bold" textAnchor="middle">
            <text x="280" y="107">
              3
            </text>
            <path
              d="M246 124H314"
              stroke="white"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <text x="280" y="181">
              4
            </text>
          </g>
        </svg>
        <p className="mt-2 text-teal-100">
          Matemáticas · 5.º y 6.º de primaria
        </p>
      </section>
      <section className="mx-auto w-full max-w-md self-center px-7 py-12">
        <h1 className="mb-7 text-3xl font-bold tracking-tight">
          {cuenta ? 'Mi cuenta' : 'Inicia sesión'}
        </h1>
        {error && Object.hasOwn(errores, error) && (
          <p role="alert" className="mb-5 text-red-800">
            {errores[error as keyof typeof errores]}
          </p>
        )}
        {cuenta ? (
          <>
            <p className="text-xl font-semibold">{cuenta.username}</p>
            {cuenta.platformAdmin && <p>Administrador general</p>}
            {cuenta.memberships.map((m) => (
              <p className="my-4" key={m.institutionId}>
                {roles[m.role]} · {m.institution.name}
              </p>
            ))}
          </>
        ) : null}
        <form method="post" action="/session" className="grid gap-5">
          {cuenta || resultado.status >= 500 ? (
            <button className={boton} name="action" value="logout">
              Cerrar sesión
            </button>
          ) : (
            <>
              <label className="font-semibold">
                Usuario
                <input
                  name="username"
                  autoComplete="username"
                  autoCapitalize="none"
                  required
                  maxLength={40}
                  className={campo}
                />
              </label>
              <label className="font-semibold">
                Contraseña
                <input
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  maxLength={128}
                  className={campo}
                />
              </label>
              <button className={boton}>Ingresar</button>
            </>
          )}
        </form>
      </section>
    </main>
  );
}
