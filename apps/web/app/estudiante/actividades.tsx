import {
  ArrowRight,
  Pause,
  Lightbulb,
  ShieldCheck,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import type { Diagnostico, Ruta, Enviar } from './tipos';

function Opciones({
  instruction,
  options: opciones,
  name: nombre,
}: {
  instruction: string;
  options: string[];
  name: string;
}) {
  return (
    <fieldset className="options">
      <legend>{instruction}</legend>
      {opciones.map((texto, i) => (
        <label key={i}>
          <input required type="radio" name={nombre} value={i} />
          <span>{String.fromCharCode(65 + i)}</span>
          {texto}
        </label>
      ))}
    </fieldset>
  );
}
const pasos = [
  'interpretation',
  'data',
  'vocabulary',
  'operation',
  'calculation',
];
const etiquetas = [
  'Comprender',
  'Datos',
  'Vocabulario',
  'Operación',
  'Cálculo',
];

export function Evaluacion({
  d,
  send,
  route,
  back: volver,
}: {
  d: Diagnostico;
  send: Enviar;
  route: () => void;
  back: () => void;
}) {
  const siguiente = d.next;
  if (!siguiente || d.state === 'PAUSED')
    return (
      <section className="panel stack">
        <h2>{siguiente ? 'Evaluación en pausa' : 'Evaluación terminada'}</h2>
        <p>
          {siguiente
            ? 'Guardamos tu lugar. Puedes seguir desde el mismo paso.'
            : 'Revisa tu ruta para practicar lo que necesitas.'}
        </p>
        <div className="actions">
          {siguiente && (
            <button className="primary" onClick={() => send('resume')}>
              Reanudar
            </button>
          )}
          {(d.number > 1 || !siguiente) && (
            <button className="primary" onClick={route}>
              Abrir mi ruta <ArrowRight />
            </button>
          )}
          <button className="plain" onClick={volver}>
            Volver al inicio
          </button>
        </div>
      </section>
    );
  const paso = pasos.indexOf(siguiente.step);
  return (
    <div className="columns">
      <section className="panel stack">
        <div className="row">
          <span className="pill">
            <BookOpen />
            {siguiente.area}
          </span>
          <button onClick={() => send('pause')} className="plain">
            <Pause /> Pausar
          </button>
        </div>
        <h2>{siguiente.prompt}</h2>
        <form
          key={d.number + siguiente.step}
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            send('answers', {
              number: d.number,
              step: siguiente.step,
              requestId: crypto.randomUUID(),
              choice: Number(new FormData(e.currentTarget).get('choice')),
            });
          }}
        >
          <Opciones {...siguiente} name="choice" />
          <div className="actions">
            <button className="primary">
              Responder <ArrowRight />
            </button>
            <button
              type="button"
              className="plain"
              onClick={() =>
                send('answers', {
                  number: d.number,
                  step: siguiente.step,
                  requestId: crypto.randomUUID(),
                  choice: null,
                })
              }
            >
              No lo sé
            </button>
          </div>
        </form>
      </section>
      <aside className="panel stack">
        <h2>
          Problema {d.blockCount + 1} de {d.limitItems}
        </h2>
        <p>En este bloque · Paso {paso + 1} de 5</p>
        <progress value={paso + 1} max="5" aria-label="Pasos del problema" />
        {etiquetas.map((s, i) => (
          <div key={s} className={'line ' + (paso === i ? 'active' : '')}>
            {paso > i ? <CheckCircle2 /> : <b>0{i + 1}</b>}
            {s}
          </div>
        ))}
      </aside>
    </div>
  );
}

const comentario: Record<string, string> = {
  practice_error: 'Revisa el planteamiento y prueba otra vez.',
  assisted: '¡Bien! Ahora practica sin pistas.',
  ready_to_verify: '¡Muy bien! Es hora de resolver sin ayuda.',
  verify_error: 'Vamos a revisar qué parte del problema te costó.',
  return_to_practice: 'Volvamos a practicar.',
  confirm_again: '¡Correcto! Resuelve otro problema sin ayuda.',
  independent: '¡Lo lograste sin ayuda!',
};

export function Recuperacion({
  r,
  send,
  back: volver,
}: {
  r: Ruta;
  send: Enviar;
  back: () => void;
}) {
  const tarea = r.task;
  const actual = r.nodes.find((n) => !n.mastered);
  const pistas = tarea?.hints ?? [];
  const verificar = tarea?.mode === 'VERIFY';
  const aviso =
    r.state === 'PAUSED'
      ? 'Ruta en pausa'
      : r.state === 'MASTERED'
        ? '¡Completaste tu ruta!'
        : r.reason === 'no_unseen_equivalent'
          ? 'Faltan problemas nuevos para verificar tu avance.'
          : 'Faltan actividades de práctica.';
  return (
    <div className="columns">
      <section className="panel stack">
        {!tarea ? (
          <>
            <h2>{aviso}</h2>
            {r.state !== 'MASTERED' && (
              <>
                <p>Tu avance está guardado.</p>
                <button className="primary" onClick={() => send('resume')}>
                  {r.state === 'PAUSED'
                    ? 'Reanudar'
                    : 'Buscar actividades nuevas'}
                </button>
              </>
            )}
            <button className="plain" onClick={volver}>
              Volver al inicio
            </button>
          </>
        ) : (
          <>
            <div className="row">
              <span className="pill">
                {verificar ? (
                  <>
                    <ShieldCheck />
                    EduVerify
                  </>
                ) : tarea.mode === 'PRACTICE' ? (
                  <>
                    <Lightbulb />
                    EduThink
                  </>
                ) : (
                  'EduRead'
                )}
              </span>
              <button onClick={() => send('pause')} className="plain">
                <Pause />
                Pausar
              </button>
            </div>
            {comentario[r.reason] && (
              <p role="status" className="note">
                {comentario[r.reason]}
              </p>
            )}
            <h2>{tarea.prompt}</h2>
            {verificar && (
              <p>
                Reto sin ayuda · {(actual?.streak ?? 0) + 1} de {r.threshold}
              </p>
            )}
            <form
              className="stack"
              key={tarea.id}
              onSubmit={(e) => {
                e.preventDefault();
                const datos = new FormData(e.currentTarget);
                send('answers', {
                  taskId: tarea.id,
                  ...(tarea.checks
                    ? {
                        choices: tarea.checks.map((c) =>
                          Number(datos.get(c.step)),
                        ),
                      }
                    : { answer: datos.get('answer') }),
                });
              }}
            >
              {tarea.checks ? (
                tarea.checks.map((c) => (
                  <Opciones key={c.step} {...c} name={c.step} />
                ))
              ) : (
                <label>
                  Tu respuesta
                  <input
                    className="entry"
                    required
                    name="answer"
                    maxLength={500}
                    autoComplete="off"
                    pattern=".*\S.*"
                  />
                </label>
              )}
              {pistas.map((h) => (
                <p key={h.level} className="note">
                  <strong>Pista {h.level} · </strong>
                  {h.text}
                </p>
              ))}
              <div className="actions">
                <button className="primary">
                  Comprobar <ArrowRight />
                </button>
                {tarea.mode === 'PRACTICE' && pistas.length < 3 && (
                  <button
                    className="plain"
                    type="button"
                    onClick={() =>
                      send('hints', {
                        taskId: tarea.id,
                        level: pistas.length + 1,
                      })
                    }
                  >
                    <Lightbulb />
                    Pedir pista
                  </button>
                )}
              </div>
            </form>
          </>
        )}
      </section>
      <aside className="panel stack">
        <h2>Mi ruta de refuerzo</h2>
        {r.nodes.map((nodo, i) => (
          <div key={i} className={'line ' + (nodo === actual ? 'active' : '')}>
            {nodo.mastered ? <CheckCircle2 /> : <b>{i + 1}</b>}
            <div>
              {nodo.competency.title}
              <small>
                {nodo.mastered
                  ? 'Superada'
                  : nodo === actual
                    ? 'En curso'
                    : 'Pendiente'}
              </small>
            </div>
          </div>
        ))}
      </aside>
    </div>
  );
}
