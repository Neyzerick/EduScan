'use client';
import {
  useState,
  useTransition,
  useRef,
  useEffect,
  useLayoutEffect,
} from 'react';
import {
  Home as Inicio,
  ClipboardCheck,
  Network,
  Route as Way,
  Flag,
  ChartNoAxesColumn,
  Medal,
  LogOut,
  ArrowRight,
  Menu,
  X,
  BookOpen,
  ShoppingBasket,
  CheckCircle2,
  GraduationCap,
  LockKeyhole,
} from 'lucide-react';
import { aprender } from './acciones';
import { Paisaje } from './paisaje';
import { Evaluacion, Recuperacion } from './actividades';
import type { Diagnostico, Resumen, Ruta, Sesion, Mision } from './tipos';
import './estudiante.css';
import { Misiones, Reto } from './eduquest/misiones';

const navegacion = [
  ['Inicio', Inicio],
  ['Evaluaciones', ClipboardCheck],
  ['Competencias', Network],
  ['Mi ruta', Way],
  ['Misiones', Flag],
  ['Progreso', ChartNoAxesColumn],
  ['Mis logros', Medal],
] as const;
type Pagina = (typeof navegacion)[number][0];
const estados: Record<string, string> = {
  PAUSED: 'En pausa',
  ACTIVE: 'En curso',
  FINISHED: 'Terminada',
  PENDING: 'Faltan actividades',
  MASTERED: 'Superada',
};
type Props = {
  username: string;
  schools: { name: string; id: string }[];
  initial: Resumen | null;
  logoutError: boolean;
};
export function Estudiante({
  username: nombreUsuario,
  schools: colegios,
  initial: inicial,
  logoutError,
}: Props) {
  const [colegio, cambiarColegio] = useState(colegios[0].id);
  const [page, cambiarPagina] = useState<Pagina>('Inicio');
  const [menu, mostrarMenu] = useState(false);
  const [datos, actualizarDatos] = useState(inicial);
  const [diagnostico, actualizarDiagnostico] = useState<Diagnostico | null>(
    null,
  );
  const [route, actualizarRuta] = useState<Ruta | null>(null);
  const [mision, actualizarMision] = useState<Mision | null>(null);
  const [aviso, mostrarAviso] = useState(
    logoutError ? 'No pudimos cerrar la sesión. Vuelve a intentarlo.' : '',
  );
  const [busy, iniciar] = useTransition();
  const main = useRef<HTMLElement>(null);
  const movido = useRef(false);
  useLayoutEffect(() => {
    if (movido.current && !busy && !menu) {
      movido.current = false;
      main.current?.focus({ preventScroll: true });
    }
  });
  const alternar = useRef<HTMLButtonElement>(null);
  const barra = useRef<HTMLElement>(null);
  const devolverFoco = useRef(false);
  useEffect(() => {
    if (menu) {
      barra.current
        ?.querySelector<HTMLButtonElement>('button[aria-current]')
        ?.focus();
      const escritorio = window.matchMedia('(min-width: 1001px)');
      const cerrar = () => mostrarMenu(false);
      escritorio.addEventListener('change', cerrar);
      return () => escritorio.removeEventListener('change', cerrar);
    }
    if (devolverFoco.current) {
      alternar.current?.focus();
      devolverFoco.current = false;
    }
  }, [menu]);
  function cerrar() {
    devolverFoco.current = true;
    mostrarMenu(false);
  }
  const [grado, cambiarGrado] = useState('0');
  const base = 'student/' + colegio;
  function ejecutar(fn: () => Promise<void>) {
    if (busy) return;
    mostrarAviso('');
    iniciar(async () => {
      try {
        await fn();
      } catch (e) {
        mostrarAviso(
          e instanceof Error && e.name === 'RequestError'
            ? e.message
            : 'No pudimos conectar. Vuelve a intentarlo.',
        );
      }
    });
  }
  async function solicitud<T>(path: string, cuerpo?: object): Promise<T> {
    const resultado = await aprender(path, cuerpo);
    if (resultado.status === 401) {
      window.location.reload();
      throw new Error();
    }
    if (!resultado.data) {
      const e = new Error(
        resultado.status === 409
          ? 'La actividad no está disponible en este paso. Vuelve a abrirla desde el menú.'
          : resultado.status === 400
            ? 'Revisa tu respuesta.'
            : 'No pudimos abrir la actividad. Inténtalo de nuevo.',
      );
      e.name = 'RequestError';
      throw e;
    }
    return resultado.data;
  }
  function abrir(section: Pagina) {
    cambiarPagina(section);
    actualizarDiagnostico(null);
    actualizarRuta(null);
    actualizarMision(null);
    mostrarMenu(false);
    window.scrollTo(0, 0);
    movido.current = true;
  }
  function navegar(section: Pagina, id = colegio) {
    ejecutar(async () => {
      const resumen = await solicitud<Resumen>('student/' + id);
      cambiarColegio(id);
      actualizarDatos(resumen);
      abrir(section);
    });
  }
  function evaluar(path: string, cuerpo?: object) {
    ejecutar(async () => {
      const resultado = await solicitud<Diagnostico>(
        'diagnostics' + path,
        cuerpo,
      );
      abrir('Evaluaciones');
      actualizarDiagnostico(resultado);
    });
  }
  function recuperar(id: string, accion = 'start', cuerpo: object = {}) {
    ejecutar(async () => {
      const resultado = await solicitud<Ruta>(
        'recovery/' + id + '/' + accion,
        cuerpo,
      );
      abrir('Mi ruta');
      actualizarRuta(resultado);
    });
  }
  function abrirMision(q: Mision) {
    abrir('Misiones');
    actualizarMision(q);
    mostrarAviso('');
  }
  const catalogo = datos?.catalog ?? [];
  const sesiones = datos?.sessions ?? [];
  const misiones = datos?.quests ?? [];
  const disponibles = catalogo.filter((c) => c.ready);
  const verificado = catalogo.filter((c) => c.mastered).length;
  const completado = misiones.filter((q) => q.completedAt).length;
  const progreso = catalogo.length
    ? Math.round((verificado * 100) / catalogo.length)
    : 0;
  const siguienteMision = misiones.find((q) => !q.completedAt);
  const siguienteSesion = sesiones.find(
    (s) => s.recovery !== 'MASTERED' && s.recovery !== 'PENDING',
  );
  const titulo = (s: Sesion) =>
    catalogo.find((c) => c.id === s.competencyId)?.title ?? 'Matemática';
  function continuar(s: Sesion) {
    if (s.recovery || s.state === 'FINISHED')
      recuperar(s.id, s.recovery === 'PAUSED' ? 'resume' : 'start');
    else evaluar('/' + s.id);
  }
  const volver = () => navegar('Inicio');
  const vacio = (
    <p className="note">
      Todavía no hay evaluaciones disponibles. Puedes empezar una misión.
    </p>
  );
  const medidor = (
    <div className="meter">
      <div
        className="progressDial"
        style={{
          background: 'conic-gradient(#0ca59d ' + progreso + '%,#e5eff6 0)',
        }}
      >
        <strong>{progreso}%</strong>
      </div>
      <div>
        <strong>
          {verificado} de {catalogo.length}
        </strong>
        <p>Competencias superadas sin ayuda</p>
      </div>
    </div>
  );
  function historial(routes: boolean) {
    const filas = sesiones.filter(
      (s) => !routes || s.problems > 0 || s.recovery,
    );
    return (
      <section className="panel stack">
        <h2>{routes ? 'Rutas de refuerzo' : 'Mis evaluaciones'}</h2>
        {!filas.length && (
          <>
            <p>
              {routes
                ? 'Resuelve un problema y pausa o termina la evaluación para abrir tu ruta.'
                : 'Aún no has empezado una evaluación.'}
            </p>
            {routes && (
              <button className="plain" onClick={() => navegar('Evaluaciones')}>
                Ver evaluaciones <ArrowRight />
              </button>
            )}
          </>
        )}
        {filas.map((s) => (
          <div key={s.id} className="row divider">
            <div>
              <strong>{titulo(s)}</strong>
              <small>
                {new Date(s.createdAt).toLocaleDateString('es-BO')} ·{' '}
                {estados[routes ? (s.recovery ?? s.state) : s.state]}
                {!routes &&
                  ' · ' +
                    s.problems +
                    (s.problems === 1
                      ? ' problema respondido'
                      : ' problemas respondidos')}
              </small>
            </div>
            <button
              className="plain"
              onClick={() =>
                routes && (s.state !== 'ACTIVE' || s.recovery)
                  ? recuperar(s.id)
                  : evaluar('/' + s.id)
              }
            >
              {routes && (s.state !== 'ACTIVE' || s.recovery)
                ? 'Abrir ruta'
                : s.state === 'FINISHED'
                  ? 'Ver resultado'
                  : 'Continuar'}{' '}
              <ArrowRight />
            </button>
          </div>
        ))}
      </section>
    );
  }
  return (
    <div
      className="campus"
      onKeyDown={(e) => {
        if (menu && e.key === 'Escape') cerrar();
      }}
    >
      <aside
        ref={barra}
        id="navigation"
        className={'rail ' + (menu ? 'shown' : '')}
      >
        <div className="brand">
          <BookOpen />
          Edu<span>Scan</span>
        </div>
        <nav aria-label="Secciones">
          {navegacion.map(([nombre, Icono]) => (
            <button
              key={nombre}
              aria-current={page === nombre ? 'page' : undefined}
              onClick={() => navegar(nombre)}
            >
              <Icono />
              {nombre}
            </button>
          ))}
        </nav>
        <form action="/session" method="post">
          <small>Estudiante</small>
          <strong>{nombreUsuario}</strong>
          <button name="action" value="logout">
            <LogOut />
            Cerrar sesión
          </button>
        </form>
      </aside>
      {menu && (
        <button aria-label="Cerrar menú" className="shade" onClick={cerrar} />
      )}
      <div className="workspace" inert={menu}>
        <header>
          <button
            className="mobileMenu"
            ref={alternar}
            aria-controls="navigation"
            aria-label="Menú"
            aria-expanded={menu}
            onClick={() => mostrarMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
          <strong>
            EduScan <span> / {page}</span>
          </strong>
          <div className="school">
            <GraduationCap />
            {colegios.length === 1 ? (
              colegios[0].name
            ) : (
              <select
                aria-label="Institución"
                value={colegio}
                onChange={(e) => navegar('Inicio', e.target.value)}
              >
                {colegios.map((s) => (
                  <option value={s.id} key={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
          </div>
          <b className="avatar">{nombreUsuario.slice(0, 2).toUpperCase()}</b>
        </header>
        <main ref={main} tabIndex={-1} aria-busy={busy}>
          <p className="eyebrow">
            Estudiante <span>/</span> Matemática
          </p>
          <h1>
            {page === 'Inicio'
              ? '¡Hola, ' + nombreUsuario + '!'
              : diagnostico
                ? 'Evaluación adaptativa'
                : route
                  ? 'Mi ruta de refuerzo'
                  : mision
                    ? mision.title
                    : page}
          </h1>
          {aviso && (
            <p className="note" role="alert">
              {aviso}
            </p>
          )}
          {busy && (
            <div className="loading" role="status">
              Un momento…
            </div>
          )}
          <fieldset disabled={busy} className="stack">
            {!datos ? (
              <section className="panel stack">
                <p>No pudimos cargar tu espacio.</p>
                <button className="primary" onClick={volver}>
                  Volver a intentar
                </button>
              </section>
            ) : diagnostico ? (
              <Evaluacion
                d={diagnostico}
                back={volver}
                route={() => recuperar(diagnostico.id)}
                send={(suffix, cuerpo) =>
                  evaluar('/' + diagnostico.id + '/' + suffix, cuerpo ?? {})
                }
              />
            ) : route ? (
              <Recuperacion
                r={route}
                back={volver}
                send={(suffix, cuerpo) =>
                  recuperar(route.diagnosticId, suffix, cuerpo)
                }
              />
            ) : page === 'Inicio' ? (
              <>
                <section className="hero">
                  <Paisaje />
                  <div className="stack">
                    <strong>
                      {siguienteSesion
                        ? 'Continúa tu aprendizaje'
                        : 'Para empezar'}
                    </strong>
                    <h2>
                      {siguienteSesion
                        ? titulo(siguienteSesion)
                        : disponibles.length
                          ? 'Descubre lo que sabes'
                          : 'Matemáticas en tu día a día'}
                    </h2>
                    <p>
                      {siguienteSesion
                        ? 'Retoma tu actividad desde el último paso.'
                        : disponibles.length
                          ? 'Elige una evaluación y avanza a tu ritmo.'
                          : 'Practica con situaciones cotidianas de Bolivia.'}
                    </p>
                    <button
                      className="primary"
                      onClick={() =>
                        siguienteSesion
                          ? continuar(siguienteSesion)
                          : navegar(
                              disponibles.length ? 'Evaluaciones' : 'Misiones',
                            )
                      }
                    >
                      {siguienteSesion
                        ? 'Continuar'
                        : disponibles.length
                          ? 'Ver evaluaciones'
                          : 'Explorar misiones'}
                      <ArrowRight />
                    </button>
                  </div>
                </section>
                <div className="pair">
                  <section className="panel stack">
                    <h2>Mi progreso</h2>
                    {medidor}
                    <button
                      className="plain"
                      onClick={() => navegar('Progreso')}
                    >
                      Ver progreso <ArrowRight />
                    </button>
                  </section>
                  <section className="panel stack">
                    <h2>
                      {siguienteMision ? 'Mi próxima misión' : 'Mis logros'}
                    </h2>
                    <div className="meter">
                      <div className="tile">
                        <ShoppingBasket />
                      </div>
                      <div>
                        <strong>
                          {siguienteMision?.title ?? '¡Misiones completadas!'}
                        </strong>
                        <p>
                          EduQuest · {completado} de {misiones.length}{' '}
                          completadas
                        </p>
                      </div>
                    </div>
                    <button
                      className="plain"
                      onClick={() =>
                        siguienteMision
                          ? abrirMision(siguienteMision)
                          : navegar('Mis logros')
                      }
                    >
                      {siguienteMision ? 'Ver misión' : 'Ver logros'}{' '}
                      <ArrowRight />
                    </button>
                  </section>
                </div>
              </>
            ) : page === 'Evaluaciones' || page === 'Competencias' ? (
              <>
                <section className="panel stack">
                  <div className="row">
                    <h2>
                      {page === 'Evaluaciones'
                        ? 'Nueva evaluación'
                        : 'Mapa de competencias'}
                    </h2>
                    <select
                      aria-label="Grado"
                      value={grado}
                      onChange={(e) => cambiarGrado(e.target.value)}
                    >
                      <option value="0">Ambos grados</option>
                      <option value="5">5.º de primaria</option>
                      <option value="6">6.º de primaria</option>
                    </select>
                  </div>
                  {!catalogo.some(
                    (c) =>
                      (page === 'Competencias' || c.ready) &&
                      (!Number(grado) || c.grade === Number(grado)),
                  ) && vacio}
                  {catalogo
                    .filter(
                      (c) =>
                        (page === 'Competencias' || c.ready) &&
                        (!Number(grado) || c.grade === Number(grado)),
                    )
                    .map((c) => (
                      <div className="row divider" key={c.id}>
                        <div>
                          <small>
                            {c.grade}.º de primaria{' '}
                            {c.mastered ? '· Superada' : ''}
                          </small>
                          <strong>{c.title}</strong>
                          <p>{c.objective}</p>
                          {c.assigned && <small>Asignada por tu grupo</small>}
                          {page === 'Competencias' &&
                            c.prerequisites.length > 0 && (
                              <small>
                                Antes de empezar · {c.prerequisites.join(' · ')}
                              </small>
                            )}
                        </div>
                        {c.ready ? (
                          <button
                            className="primary"
                            onClick={() =>
                              evaluar('', {
                                institutionId: colegio,
                                competencyId: c.id,
                              })
                            }
                          >
                            Empezar <ArrowRight />
                          </button>
                        ) : (
                          <small>Sin evaluación</small>
                        )}
                      </div>
                    ))}
                </section>
                {page === 'Evaluaciones' && historial(false)}
              </>
            ) : page === 'Mi ruta' ? (
              historial(true)
            ) : page === 'Progreso' ? (
              <div className="pair">
                <section className="panel stack">
                  <h2>Mi progreso</h2>
                  {medidor}
                  {catalogo.map((c) => (
                    <div key={c.id} className="row divider">
                      {c.title}
                      <small>{c.mastered ? 'Superada' : 'Por verificar'}</small>
                    </div>
                  ))}
                </section>
                <section className="panel stack">
                  <h2>Mi actividad</h2>
                  <p>
                    {sesiones.filter((s) => s.state === 'FINISHED').length}{' '}
                    evaluaciones terminadas
                  </p>
                  <p>
                    {completado} de {misiones.length} misiones completadas
                  </p>
                  <progress
                    aria-label="Misiones completadas"
                    max={misiones.length}
                    value={completado}
                  />
                  <button
                    className="plain"
                    onClick={() => navegar('Mis logros')}
                  >
                    Mis logros <ArrowRight />
                  </button>
                </section>
              </div>
            ) : mision ? (
              <Reto
                key={mision.id}
                ocupado={busy}
                mision={mision}
                misiones={misiones}
                abrir={abrirMision}
                volver={() => navegar('Misiones')}
                logros={() => navegar('Mis logros')}
                comprobar={(answer, fallo) =>
                  ejecutar(async () => {
                    const resultado = await solicitud<{ correct: boolean }>(
                      base + '/quests/' + mision.id,
                      { answer },
                    );
                    if (!resultado.correct) {
                      fallo();
                      return;
                    }
                    const actualizado = await solicitud<Resumen>(base);
                    actualizarDatos(actualizado);
                    const ganada = actualizado.quests.find(
                      (q) => q.id === mision.id,
                    );
                    if (ganada) abrirMision(ganada);
                  })
                }
              />
            ) : page === 'Misiones' ? (
              <Misiones misiones={misiones} abrir={abrirMision} />
            ) : (
              <div className="cards">
                {misiones.map((q, i) => {
                  return (
                    <section key={q.id} className="panel stack">
                      <div className={'tile color' + i}>
                        {q.completedAt ? <Medal /> : <LockKeyhole />}
                      </div>
                      <h2>{q.badge}</h2>
                      <p>{q.title}</p>
                      {q.completedAt ? (
                        <span className="pill">
                          <CheckCircle2 />
                          Logrado
                        </span>
                      ) : (
                        <button
                          className="plain"
                          onClick={() => abrirMision(q)}
                        >
                          Ver misión <ArrowRight />
                        </button>
                      )}
                    </section>
                  );
                })}
              </div>
            )}
          </fieldset>
        </main>
      </div>
    </div>
  );
}
