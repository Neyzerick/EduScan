'use client';
import { useRef, useState } from 'react';
import {
  Lightbulb,
  ArrowRight,
  Check,
  RotateCcw,
  Palette,
  Spool,
} from 'lucide-react';
import {
  Boton,
  Tarjeta,
  Mensaje,
  CampoNumerico,
} from '../estudiante/visual/componentes';
import { Tejido } from '../estudiante/visual/tejido';
import s from './diseno.module.css';

const retos = [
  [3, 4],
  [2, 6],
  [4, 5],
];
export function Taller() {
  const [guia, verGuia] = useState(false);
  const [paso, avanzar] = useState(0);
  const [seleccion, elegir] = useState<number[]>([]);
  const [ayuda, ayudar] = useState<'sin usar' | 'visible' | 'oculta'>(
    'sin usar',
  );
  const pista = ayuda === 'visible';
  const [estado, marcar] = useState<'inicio' | 'revisar' | 'logro'>('inicio');
  const [meta, total] = retos[paso];
  const listo = estado === 'logro';
  const fin = paso === retos.length - 1;
  const titulo = useRef<HTMLHeadingElement>(null);
  function siguiente() {
    avanzar(fin ? 0 : paso + 1);
    elegir([]);
    ayudar('sin usar');
    marcar('inicio');
    titulo.current?.focus();
  }
  return (
    <>
      <div className={s.menu}>
        <button aria-pressed={!guia} onClick={() => verGuia(false)}>
          <Spool />
          Taller
        </button>
        <button aria-pressed={guia} onClick={() => verGuia(true)}>
          <Palette />
          Guía visual
        </button>
      </div>
      {guia ? (
        <Guia />
      ) : (
        <div className={s.columnas}>
          <Tarjeta>
            <div className={s.linea}>
              <h2 ref={titulo} tabIndex={-1}>
                Tejidos de los Andes
              </h2>
              <strong>
                {paso + 1} de {retos.length}
              </strong>
            </div>
            <p>
              Colorea{' '}
              <b>
                {meta}/{total}
              </b>{' '}
              del tejido. Toca una franja para pintarla y otra vez para quitarle
              el color.
            </p>
            <Tejido
              partes={total}
              bloqueado={listo}
              seleccion={seleccion}
              cambiar={(lista) => {
                elegir(lista);
                marcar('inicio');
              }}
            />
            <div className={s.linea}>
              <span aria-live="polite">
                {seleccion.length} de {total} con color
              </span>
              <Boton
                onClick={
                  listo
                    ? siguiente
                    : () =>
                        marcar(seleccion.length === meta ? 'logro' : 'revisar')
                }
              >
                {listo ? (
                  fin ? (
                    <>
                      <RotateCcw />
                      Repetir
                    </>
                  ) : (
                    <>
                      Siguiente
                      <ArrowRight />
                    </>
                  )
                ) : (
                  <>
                    <Check />
                    Comprobar
                  </>
                )}
              </Boton>
            </div>
          </Tarjeta>
          <Tarjeta>
            <h2>Con Killa</h2>
            <Mensaje
              gesto={
                listo
                  ? 'logro'
                  : estado === 'revisar' || pista
                    ? 'pista'
                    : 'saludo'
              }
            >
              {listo
                ? '¡Lo lograste! Coloreaste ' +
                  meta +
                  ' de ' +
                  total +
                  ' partes iguales. Eso representa ' +
                  meta +
                  '/' +
                  total +
                  '.'
                : estado === 'revisar'
                  ? seleccion.length < meta
                    ? 'Te faltan franjas. Compara las que pintaste con el número de arriba.'
                    : 'Pintaste de más. Prueba quitar color a alguna franja.'
                  : '¿Qué número te dice cuántas franjas debes pintar?'}
            </Mensaje>
            {!listo && (
              <>
                <Boton
                  variante="suave"
                  aria-expanded={pista}
                  onClick={() => ayudar(pista ? 'oculta' : 'visible')}
                >
                  <Lightbulb />
                  {pista ? 'Ocultar pista' : 'Dame una pista'}
                </Boton>
                {pista && (
                  <p>
                    Abajo, el {total} indica todas las partes iguales. Arriba,
                    el {meta} indica las que llevan color.
                  </p>
                )}
              </>
            )}
            {listo && (
              <p>
                {ayuda !== 'sin usar'
                  ? 'Practicaste con una pista. Intenta el próximo tejido sin ayuda.'
                  : '¿Puedes formar la misma fracción pintando otras franjas?'}
              </p>
            )}
          </Tarjeta>
        </div>
      )}
    </>
  );
}
function Guia() {
  const [error, mostrar] = useState('');
  return (
    <div className={s.columnas}>
      <Tarjeta>
        <h2>Colores y tipografía</h2>
        <div className={s.colores}>
          {['Tinta', 'Azul', 'Laguna', 'Sol', 'Cielo', 'Frambuesa'].map(
            (color) => (
              <div key={color}>
                <i
                  style={{ background: 'var(--' + color.toLowerCase() + ')' }}
                />
                {color}
              </div>
            ),
          )}
        </div>
        <p>
          DM Sans · Títulos claros, instrucciones breves y números fáciles de
          distinguir.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const valor = String(new FormData(e.currentTarget).get('numero'));
            mostrar(
              /^\d+$/.test(valor)
                ? 'ok'
                : 'Escribe un número entero, por ejemplo 5.',
            );
          }}
          noValidate
        >
          <CampoNumerico
            id="numero"
            name="numero"
            etiqueta="Prueba el campo numérico"
            unidad="Bs"
            error={error === 'ok' ? '' : error}
            onChange={() => mostrar('')}
          />
          {error === 'ok' && <p role="status">Formato válido.</p>}
          <Boton type="submit">Validar</Boton>
        </form>
      </Tarjeta>
      <Tarjeta>
        <h2>Mensajes de Killa</h2>
        <Mensaje gesto="saludo">¿Qué te pide el problema?</Mensaje>
        <Mensaje gesto="pista">
          Puedes probar otra estrategia. Agrupa las cantidades.
        </Mensaje>
        <Mensaje gesto="logro">
          ¡Buen trabajo! Ahora explica cómo lo resolviste.
        </Mensaje>
      </Tarjeta>
    </div>
  );
}
