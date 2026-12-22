import { Boton, CampoNumerico, Mensaje } from '../visual/componentes';
import Image from 'next/image';
import { useState, useRef, useLayoutEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Medal,
  ShoppingBasket,
  CableCar,
  Utensils,
  Trophy,
  Minus,
  Plus,
  RotateCcw,
  Flag,
} from 'lucide-react';
import type { Mision } from '../tipos';
import { Paisaje } from '../paisaje';
import mercado from './mercado.png';
import teleferico from './teleferico.png';
import merienda from './merienda.png';
import './misiones.css';

const aventuras = {
  mercado: {
    imagen: mercado,
    icono: ShoppingBasket,
    tema: 'Dinero',
    lugar: 'Mercado de Sucre',
    meta: 'Compra mandarinas y descubre cuánto dinero te deben devolver.',
    pistas: [
      'Busca el precio de una sola bolsa. ¿Cuántas bolsas llevas?',
      'Suma el precio de las tres bolsas. Después, quita ese gasto del dinero con el que pagaste.',
    ],
    pensar: '¿Cuánto cuestan las tres bolsas juntas?',
    revisar: '¿Qué tienes que quitar de los 50 Bs para saber tu cambio?',
    explicar:
      'Las tres bolsas cuestan 3 × 6 = 18 Bs. Si pagas con 50 Bs, te devuelven 50 − 18 = 32 Bs.',
  },
  teleferico: {
    imagen: teleferico,
    icono: CableCar,
    tema: 'Grupos iguales',
    lugar: 'La Paz',
    meta: 'Organiza la fila para que todos puedan viajar por el cielo de La Paz.',
    pistas: [
      'Una cabina lleva a 8 personas. Imagina que vas formando grupos de 8 en la fila.',
      'Divide el total de personas entre los lugares de cada cabina. Comprueba multiplicando tu respuesta por 8.',
    ],
    pensar: '¿Cuántas personas viajan en cada cabina?',
    revisar: '¿Hay lugar para las 56 personas sin que sobren cabinas?',
    explicar:
      'Al repartir 56 personas en grupos de 8, necesitas 7 cabinas. Lo compruebas porque 7 × 8 = 56.',
  },
  merienda: {
    imagen: merienda,
    icono: Utensils,
    tema: 'Fracciones',
    lugar: 'Cochabamba',
    meta: 'Reserva una parte de la merienda y reparte el resto con tus amigos.',
    pistas: [
      'Una cuarta parte es uno de cuatro grupos iguales. ¿Cuántos grupos quedan para hoy?',
      'Divide las 36 empanadas en 4 grupos iguales. Resta del total el grupo que guardas para mañana.',
    ],
    pensar: '¿Qué parte de las empanadas guardarás para mañana?',
    revisar: '¿Cuántas quedan para hoy si apartas un cuarto?',
    explicar:
      'Cada cuarto tiene 36 ÷ 4 = 9 empanadas. Guardas 9 para mañana y hoy repartes 36 − 9 = 27.',
  },
};
function ficha(q: Mision) {
  return Object.hasOwn(aventuras, q.id)
    ? aventuras[q.id as keyof typeof aventuras]
    : null;
}
type Recorrido = { misiones: Mision[]; abrir: (q: Mision) => void };
export function Misiones({ misiones, abrir }: Recorrido) {
  const total = misiones.length;
  const hechas = misiones.filter((q) => q.completedAt).length;
  return (
    <div className="eq">
      <section className="eq-ruta">
        <Paisaje />
        <div>
          <h2>
            {hechas === total ? '¡Recorrido completo!' : '¡Explora Bolivia!'}
          </h2>
          <p>
            {hechas === total
              ? 'Vuelve a ver cómo resolviste cada reto.'
              : 'Elige tu aventura y gana una insignia en cada parada.'}
          </p>
          <div className="eq-marcador">
            <Trophy /> {hechas} de {total} misiones completadas
            <span aria-hidden="true">
              {misiones.map((q) => (
                <i key={q.id} className={q.completedAt ? 'ganada' : ''} />
              ))}
            </span>
          </div>
        </div>
      </section>
      <div className="eq-cartas">
        {misiones.map((q, i) => {
          const datos = ficha(q),
            Icono = datos?.icono ?? Flag;
          return (
            <article className="eq-carta" data-lugar={q.id} key={q.id}>
              <div className="eq-portada">
                {datos && (
                  <Image
                    src={datos.imagen}
                    alt=""
                    sizes="(max-width: 740px) 94vw, 360px"
                  />
                )}
                <span className="eq-numero">
                  {q.completedAt ? <CheckCircle2 /> : <Flag />}{' '}
                  {q.completedAt ? 'Completada' : 'Misión ' + (i + 1)}
                </span>
              </div>
              <div className="eq-cuerpo">
                <div className="eq-tema">
                  <Icono />
                  {datos?.tema ?? 'EduQuest'}
                </div>
                <h2 id={'titulo-' + q.id}>{q.title}</h2>
                <p>{datos?.meta ?? q.prompt}</p>
                <div className="eq-premio">
                  <Medal />
                  {q.badge}
                </div>
                <button
                  className={q.completedAt ? 'eq-sec' : 'primary'}
                  aria-describedby={'titulo-' + q.id}
                  onClick={() => abrir(q)}
                >
                  {q.completedAt ? 'Ver solución' : 'Ver misión'} <ArrowRight />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function Material({ id }: { id: string }) {
  const [cantidad, cambiar] = useState(0);
  const mercado = id === 'mercado',
    patio = id === 'merienda';
  const limite = mercado ? 3 : patio ? 4 : 8;
  const grupo = mercado ? 6 : patio ? 9 : 8;
  const Icono = mercado ? ShoppingBasket : patio ? Utensils : CableCar;
  const titulo = mercado
    ? 'Añade las bolsas que compras. Cada una cuesta 6 Bs.'
    : patio
      ? 'Aparta para mañana una de las cuatro partes iguales. Cada punto representa una empanada.'
      : 'Añade cabinas hasta tener sitio para toda la fila. Cada punto es un asiento.';
  const unidad = mercado ? 'bolsa' : patio ? 'parte' : 'cabina';
  return (
    <div className="eq-material">
      <p>{titulo}</p>
      <div className="eq-piezas" aria-hidden="true">
        {Array.from({ length: limite }, (_, i) => (
          <span key={i} className={i < cantidad ? 'seleccionada' : ''}>
            {mercado ? (
              <>
                <Icono />6 Bs
              </>
            ) : (
              <>
                {!patio && <Icono />}
                <span className={patio ? 'eq-nueve' : 'eq-ocho'}>
                  {Array.from({ length: grupo }, (_, j) => (
                    <i key={j} />
                  ))}
                </span>
              </>
            )}
          </span>
        ))}
      </div>
      <div className="eq-contador">
        <button
          type="button"
          aria-label={'Quitar una ' + unidad}
          disabled={!cantidad}
          onClick={() => cambiar(cantidad - 1)}
        >
          <Minus />
        </button>
        <strong aria-live="polite">
          {mercado
            ? cantidad + ' de 3 bolsas · ' + cantidad * grupo + ' Bs'
            : patio
              ? cantidad + ' de 4 partes · ' + cantidad * grupo + ' para mañana'
              : cantidad +
                (cantidad === 1 ? ' cabina' : ' cabinas') +
                ' · ' +
                cantidad * grupo +
                ' asientos'}
        </strong>
        <button
          type="button"
          aria-label={'Añadir una ' + unidad}
          disabled={cantidad === limite}
          onClick={() => cambiar(cantidad + 1)}
        >
          <Plus />
        </button>
      </div>
    </div>
  );
}

type RetoProps = Recorrido & {
  ocupado: boolean;
  mision: Mision;
  volver: () => void;
  logros: () => void;
  comprobar: (valor: number, fallo: () => void) => void;
};
export function Reto({
  ocupado,
  mision: q,
  misiones,
  abrir,
  volver,
  logros,
  comprobar,
}: RetoProps) {
  const datos = ficha(q);
  const [nivel, pista] = useState(0);
  const [fallos, contar] = useState(0);
  const [mensaje, avisar] = useState('');
  const entrada = useRef<HTMLInputElement>(null);
  const reenfocar = useRef(false);
  useLayoutEffect(() => {
    if (!ocupado && reenfocar.current) {
      reenfocar.current = false;
      entrada.current?.focus();
      entrada.current?.select();
    }
  }, [fallos, ocupado]);
  const siguiente = misiones.find((m) => !m.completedAt);
  const Icono = datos?.icono ?? Flag;
  function revisar(valor: number) {
    if (q.id === 'mercado' && valor === 18)
      return 'Hallaste el costo de la compra. ¿Cuánto te devuelven de los 50 Bs?';
    if (q.id === 'merienda' && valor === 9)
      return 'Encontraste la parte de mañana. ¿Cuántas empanadas quedan para hoy?';
    if (q.id === 'teleferico')
      return valor * 8 < 56
        ? 'Con esas cabinas aún quedan personas en la fila. Prueba con más.'
        : 'Parece que sobran cabinas. ¿Puedes llevar a todos con menos?';
    return (
      (fallos ? datos?.revisar : datos?.pensar) ??
      'Lee otra vez la pregunta y revisa tu cálculo.'
    );
  }
  return (
    <div className="eq" data-lugar={q.id}>
      <div className="eq-regreso">
        <button className="plain" onClick={volver}>
          <ArrowLeft />
          Volver a misiones
        </button>
        <span className="eq-tema">
          <Icono />
          {datos?.tema ?? 'EduQuest'}
        </span>
      </div>
      <div className="eq-reto">
        <section className="eq-carta">
          {datos && (
            <div className="eq-portada">
              <Image
                src={datos.imagen}
                alt=""
                sizes="(max-width:740px) 94vw, 550px"
              />
              <span className="eq-numero">{datos.lugar}</span>
            </div>
          )}
          <div className="eq-cuerpo">
            <h2>Tu desafío</h2>
            <p className="eq-pregunta">
              {q.prompt
                .split(/(¿.*\?)/)
                .map((parte, i) =>
                  i === 1 ? <strong key={i}>{parte}</strong> : parte,
                )}
            </p>
          </div>
        </section>
        {q.completedAt ? (
          <section className="eq-carta eq-exito">
            <div className="eq-medalla">
              <Medal />
            </div>
            <h2 role="status">¡Misión completada!</h2>
            <strong>Insignia obtenida · {q.badge}</strong>
            {datos && <Mensaje gesto="logro">{datos.explicar}</Mensaje>}
            {siguiente && (
              <button className="primary" onClick={() => abrir(siguiente)}>
                Siguiente misión <ArrowRight />
              </button>
            )}
            <button className="plain" onClick={logros}>
              Ver logros <Trophy />
            </button>
          </section>
        ) : (
          <section className="eq-carta eq-resolver">
            <div className="eq-premio">
              <Medal />
              Insignia · {q.badge}
            </div>
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                const texto = entrada.current!.value.trim();
                if (!/^\d+$/.test(texto) || Number(texto) > 100000) {
                  avisar('Escribe un número entero entre 0 y 100 000.');
                  entrada.current?.focus();
                  return;
                }
                const valor = Number(texto);
                comprobar(valor, () => {
                  reenfocar.current = true;
                  contar(fallos + 1);
                  avisar(revisar(valor));
                });
              }}
            >
              <CampoNumerico
                id="respuesta-mision"
                ref={entrada}
                name="answer"
                etiqueta={'Tu respuesta en ' + q.unit}
                unidad={q.unit}
                error={mensaje}
                onChange={() => avisar('')}
              />
              <Boton type="submit">
                {fallos ? (
                  <>
                    <RotateCcw />
                    Volver a intentar
                  </>
                ) : (
                  <>
                    Completar misión <ArrowRight />
                  </>
                )}
              </Boton>
            </form>
            {datos && (
              <div className="eq-apoyo">
                <details>
                  <summary>
                    <Icono />
                    Explorar los datos
                  </summary>
                  <Material id={q.id} />
                </details>
                <button
                  className="plain"
                  onClick={() =>
                    pista(nivel === datos.pistas.length ? 0 : nivel + 1)
                  }
                >
                  <Lightbulb />
                  {nivel === datos.pistas.length
                    ? 'Ocultar pistas'
                    : nivel
                      ? 'Otra pista'
                      : 'Dame una pista'}
                </button>
                <div aria-live="polite">
                  {datos.pistas.slice(0, nivel).map((texto, i) => (
                    <p key={texto}>
                      <strong>Pista {i + 1}. </strong>
                      {texto}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
