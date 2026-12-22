import Link from 'next/link';
import {
  BookOpen,
  LogOut,
  Download,
  Users,
  ChartColumn,
  FileText,
  HeartHandshake,
  Settings2,
} from 'lucide-react';
import type { Account } from '../page';
import { solicitarApi } from '../autenticacion';
import { guardar as enviar } from './acciones';
import { Formulario } from './formulario';
import type { Ambito, ConNombre, Miembro, Informe } from './tipos';
import { Gestion } from './gestion';
import '../estudiante/estudiante.css';
import './portal.css';

async function leer<T>(path: string): Promise<T | null> {
  const res = await solicitarApi(path, 'GET');
  return res.ok ? res.json() : null;
}
const dia = (offset: number) =>
  new Date(Date.now() - 4 * 3600000 - offset * 86400000)
    .toISOString()
    .slice(0, 10);
const actividades = [
  [
    'paper',
    'Fracciones con papel',
    'Doblen una hoja en dos y otra igual en cuatro. Comparen una mitad con dos cuartos. ¿Qué observan?',
  ],
  [
    'shop',
    'Mercado en casa',
    'Usen fichas para representar 30 Bs. Compren dos productos de 7 Bs y expliquen cómo calcular el cambio.',
  ],
];
export async function Portal({
  account: cuenta,
  params: p,
}: {
  account: Account;
  params: Record<string, string | undefined>;
}) {
  const general = cuenta.platformAdmin;
  const colegios = general
    ? ((await leer<ConNombre[]>('institutions')) ?? [])
    : cuenta.memberships
        .filter((m) => m.role !== 'STUDENT')
        .map((m) => ({ id: m.institutionId, name: m.institution.name }));
  const colegio =
    colegios.find((s) => s.id === p.institutionId) ??
    (general ? undefined : colegios[0]);
  const id = colegio?.id;
  const rol = cuenta.memberships.find((m) => m.institutionId === id)?.role;
  const familiar = !general && rol === 'FAMILY',
    admin = !general && rol === 'ADMIN',
    teacher = !general && rol === 'TEACHER';
  const tituloSeccion = general
    ? 'Administrador general'
    : admin
      ? 'Administración institucional'
      : familiar
        ? 'EduFamily'
        : 'Panel docente';
  const [ambito, miembros] = await Promise.all([
    id && !general ? leer<Ambito>('reports/scope/' + id) : null,
    admin ? leer<Miembro[]>('institutions/' + id + '/members') : null,
  ]);
  const grupos = ambito?.groups ?? [],
    children = ambito?.children ?? [];
  const grupo =
    grupos.find((g) => g.id === p.groupId) ?? (teacher ? grupos[0] : undefined);
  const menor = children.find((c) => c.id === p.studentId) ?? children[0];
  const idEstudiante = familiar ? menor?.id : general ? null : p.studentId;
  const desde = p.from ?? dia(27),
    hasta = p.to ?? dia(0);
  const consulta = new URLSearchParams({ from: desde, to: hasta });
  if (id) consulta.set('institutionId', id);
  if (grupo) consulta.set('groupId', grupo.id);
  const resumen = '/?' + consulta;
  if (idEstudiante) consulta.set('studentId', idEstudiante);
  const faltantes = (familiar && !menor) || (teacher && !grupo);
  const informe = faltantes ? null : await leer<Informe>('reports?' + consulta);
  const t = informe?.totals;
  const pdf = !!(grupo || idEstudiante) && !general;
  return (
    <div className="campus portal">
      <aside className="rail">
        <div className="brand">
          <BookOpen />
          Edu<span>Scan</span>
        </div>
        <nav>
          <a href="#resumen">
            <ChartColumn />
            Resumen
          </a>
          <a href="#progreso">
            <FileText />
            Resultados
          </a>
          {familiar && (
            <a href="#familia">
              <HeartHandshake />
              En familia
            </a>
          )}
          {grupo && (
            <a href="#asignar">
              <Users />
              Evaluaciones
            </a>
          )}
          {(general || admin) && (
            <a href="#gestion">
              <Settings2 />
              Gestión
            </a>
          )}
        </nav>
        <form method="post" action="/session">
          <small>{tituloSeccion}</small>
          <strong>{cuenta.username}</strong>
          <button name="action" value="logout">
            <LogOut />
            Cerrar sesión
          </button>
        </form>
      </aside>
      <div className="workspace">
        <header>
          <strong>
            EduScan <span> / Matemática</span>
          </strong>
          <div className="school">
            {colegio?.name ?? 'Todas las instituciones'}
          </div>
          <b className="avatar">{cuenta.username.slice(0, 2).toUpperCase()}</b>
        </header>
        <main className="stack" id="resumen">
          <div className="row">
            <div>
              <p className="eyebrow">{tituloSeccion}</p>
              <h1>
                {informe?.student
                  ? 'Informe de ' + informe.student
                  : (grupo?.name ??
                    (general ? 'Resumen de la plataforma' : tituloSeccion))}
              </h1>
            </div>
            {pdf && informe && (
              <a className="primary" href={'/portal/download?' + consulta}>
                <Download />
                Descargar PDF
              </a>
            )}
          </div>
          {p.error === 'logout' && (
            <p className="note" role="alert">
              No se pudo cerrar la sesión.
            </p>
          )}
          {(general || colegios.length > 1) && (
            <form className="filters">
              <label>
                Institución
                <select name="institutionId" defaultValue={id ?? ''}>
                  {general && <option value="">Todas las instituciones</option>}
                  {colegios.map((s) => (
                    <option value={s.id} key={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <input type="hidden" name="from" value={desde} />
              <input type="hidden" name="to" value={hasta} />
              <button className="plain">Cambiar institución</button>
            </form>
          )}
          <form className="filters">
            {id && <input type="hidden" name="institutionId" value={id} />}
            {familiar && menor && (
              <label>
                Estudiante
                <select name="studentId" defaultValue={idEstudiante ?? ''}>
                  {children.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {(admin || teacher) && (
              <label>
                Grupo
                <select name="groupId" defaultValue={grupo?.id ?? ''}>
                  {admin && <option value="">Todo el centro</option>}
                  {grupos.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {idEstudiante && !familiar && (
              <input type="hidden" name="studentId" value={idEstudiante} />
            )}
            <label>
              Desde
              <input type="date" required name="from" defaultValue={desde} />
            </label>
            <label>
              Hasta
              <input type="date" required name="to" defaultValue={hasta} />
            </label>
            <button className="primary">Aplicar filtros</button>
            {idEstudiante && !familiar && <a href={resumen}>Volver al grupo</a>}
          </form>
          {!informe || !t ? (
            <p className="note">
              {faltantes
                ? familiar
                  ? 'Aún no tienes estudiantes vinculados.'
                  : 'Aún no tienes grupos asignados.'
                : 'No se pudo consultar este ámbito. Revisa los filtros o vuelve al inicio.'}{' '}
              <Link href="/">Inicio</Link>
            </p>
          ) : (
            <>
              <div className="metrics">
                {[
                  [
                    informe.student
                      ? 'Problemas de diagnóstico'
                      : 'Estudiantes',
                    informe.student ? t.diagnostic : informe.studentCount,
                  ],
                  ['Intentos', t.attempts],
                  ['Aciertos', t.correct],
                  ['Misiones', t.missions],
                ].map(([label, valor]) => (
                  <div key={label} className="panel">
                    <p>{label}</p>
                    <strong>{valor}</strong>
                  </div>
                ))}
              </div>
              <section className="panel stack" id="progreso">
                <div className="row">
                  <h2>Resultados por competencia</h2>
                  <span className="pill">{t.mastered} acreditaciones</span>
                </div>
                <p>
                  Diagnóstico · {t.diagnostic}　 Práctica · {t.practice}　 Retos
                  sin ayuda · {t.verify}　 Revisión · {t.recheck}
                </p>
                <small>
                  Un intento por problema terminado. Los aciertos incluyen
                  práctica con ayuda. Las misiones se cuentan aparte.
                </small>
                {informe.topics.map((c) => (
                  <div className="topic" key={c.title}>
                    <strong>{c.title}</strong>
                    <progress
                      aria-label={c.title}
                      max={c.attempts}
                      value={c.correct}
                    />
                    <span>
                      {c.correct} de {c.attempts} aciertos
                    </span>
                  </div>
                ))}
              </section>
              <div className="pair">
                <section className="panel stack">
                  <h2>Dificultades observadas</h2>
                  {Object.entries({
                    Comprensión: t.comprehension,
                    'Selección de operación': t.operation,
                    Cálculo: t.calculation,
                    'Evidencia insuficiente': t.insufficient,
                  }).map(([nombre, cantidad]) => (
                    <div className="row" key={nombre}>
                      {nombre}
                      <b>{cantidad}</b>
                    </div>
                  ))}
                </section>
                <section className="panel stack">
                  <h2>Próximo paso</h2>
                  <p>{informe.recommendation}</p>
                  <small>
                    Período según la hora de Bolivia. Se consideran los
                    integrantes actuales.
                  </small>
                </section>
              </div>
              {!general && !idEstudiante && (
                <section className="panel stack">
                  <h2>Seguimiento individual</h2>
                  {!informe.students.length && (
                    <p>No hay estudiantes en este grupo.</p>
                  )}
                  {informe.students.map((s) => (
                    <div className="row divider" key={s.id}>
                      <div>
                        <strong>{s.name}</strong>
                        <small>
                          {s.correct} aciertos de {s.attempts} intentos ·{' '}
                          {s.missions} misiones
                        </small>
                      </div>
                      <a href={resumen + '&studentId=' + s.id}>Ver informe →</a>
                    </div>
                  ))}
                </section>
              )}
              {familiar && menor && (
                <section className="panel stack" id="familia">
                  <h2>Actividades para hacer en familia</h2>
                  {actividades.map(([code, titulo, description]) => (
                    <div className="stack divider" key={code}>
                      <strong>{titulo}</strong>
                      <p>{description}</p>
                      {menor.activities.includes(code) ? (
                        <span className="pill">Actividad completada</span>
                      ) : (
                        <Formulario
                          enviar={enviar}
                          accion="activity"
                          clase="stack"
                          boton="Marcar como realizada"
                          ocultos={{
                            institutionId: id!,
                            studentId: menor.id,
                            activity: code,
                          }}
                          campos={[]}
                        />
                      )}
                    </div>
                  ))}
                </section>
              )}
            </>
          )}
          {grupo && ambito && (
            <section id="asignar" className="panel stack">
              <h2>Evaluaciones de {grupo.name}</h2>
              {ambito.competencies
                .filter((c) =>
                  grupo.assignments.some((a) => a.competencyId === c.id),
                )
                .map((c) => (
                  <p key={c.id}>Asignada · {c.title}</p>
                ))}
              <Formulario
                enviar={enviar}
                accion="assignment"
                clase="filters"
                boton="Asignar evaluación"
                ocultos={{ institutionId: id!, groupId: grupo.id }}
                campos={[
                  {
                    nombre: 'competencyId',
                    etiqueta: 'Competencia',
                    opciones: ambito.competencies
                      .filter(
                        (c) =>
                          !grupo.assignments.some(
                            (a) => a.competencyId === c.id,
                          ),
                      )
                      .map((c) => ({
                        id: c.id,
                        name: c.grade + '.º · ' + c.title,
                      })),
                  },
                ]}
              />
            </section>
          )}
          {(general || admin) && (
            <Gestion
              global={general}
              schools={colegios}
              id={id}
              groups={grupos}
              members={miembros ?? []}
              submit={enviar}
            />
          )}
        </main>
      </div>
    </div>
  );
}
