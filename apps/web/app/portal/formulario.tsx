'use client';

import { useState, useTransition, useId } from 'react';
import type { ConNombre, EnviarFormulario } from './tipos';
import { validarCampo, type Errores } from './validacion';

type Campo = {
  nombre: string;
  etiqueta: string;
  opciones?: ConNombre[];
  inicial?: string;
  ayuda?: string;
};

export function Formulario({
  enviar,
  accion,
  titulo,
  boton,
  campos,
  ocultos,
  clase = 'panel stack',
}: {
  enviar: EnviarFormulario;
  accion: string;
  titulo?: string;
  boton: string;
  campos: Campo[];
  ocultos: Record<string, string>;
  clase?: string;
}) {
  const prefijo = useId();
  const [errores, mostrar] = useState<Errores>({});
  const [pendiente, iniciar] = useTransition();
  const [guardado, confirmar] = useState(false);
  const revisar = (nombre: string, valor: string) => {
    confirmar(false);
    mostrar((previos) => ({
      ...previos,
      general: undefined,
      [nombre]: validarCampo(nombre, valor),
    }));
  };

  return (
    <form
      className={clase}
      method="post"
      noValidate
      aria-busy={pendiente}
      onSubmit={(evento) => {
        evento.preventDefault();
        if (pendiente) return;
        const formulario = evento.currentTarget;
        const datos = new FormData(formulario);
        const fallos: Errores = {};
        confirmar(false);
        for (const { nombre } of campos) {
          const mensaje = validarCampo(nombre, String(datos.get(nombre) ?? ''));
          if (mensaje) fallos[nombre] = mensaje;
        }
        function indicar(lista: Errores) {
          mostrar(lista);
          const primero = formulario.elements.namedItem(Object.keys(lista)[0]);
          if (primero instanceof HTMLElement) primero.focus();
        }
        indicar(fallos);
        if (Object.keys(fallos).length) return;
        iniciar(async () => {
          try {
            const respuesta = await enviar(datos);
            if (Object.keys(respuesta).length) {
              indicar(respuesta);
              return;
            }
            formulario.reset();
            confirmar(true);
          } catch {
            mostrar({
              general:
                'No se pudo confirmar el guardado. Revisa la conexión y actualiza la página.',
            });
          }
        });
      }}
    >
      {titulo && <h2>{titulo}</h2>}
      <input type="hidden" name="action" value={accion} />
      {Object.entries(ocultos).map(([nombre, valor]) => (
        <input key={nombre} type="hidden" name={nombre} value={valor} />
      ))}
      {campos.map(({ nombre, etiqueta, opciones, inicial, ayuda }) => {
        const id = prefijo + nombre;
        const error = errores[nombre];
        const atributos = {
          id,
          name: nombre,
          required: true,
          'aria-invalid': Boolean(error),
          'aria-describedby': error || ayuda ? id + '-nota' : undefined,
          onBlur: (
            e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>,
          ) => {
            if (!error) revisar(nombre, e.target.value);
          },
          onChange: (
            e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
          ) => {
            confirmar(false);
            if (error || errores.general) revisar(nombre, e.target.value);
          },
        };
        return (
          <div className="campo" key={nombre}>
            <label htmlFor={id}>{etiqueta}</label>
            {opciones ? (
              <select {...atributos} defaultValue={inicial ?? ''}>
                <option value="">
                  {opciones.length
                    ? 'Selecciona una opción'
                    : 'Sin opciones disponibles'}
                </option>
                {opciones.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                {...atributos}
                type={nombre === 'password' ? 'password' : 'text'}
                autoComplete={nombre === 'password' ? 'new-password' : 'off'}
              />
            )}
            {error ? (
              <small className="error-campo" role="alert" id={id + '-nota'}>
                {error}
              </small>
            ) : (
              ayuda && <small id={id + '-nota'}>{ayuda}</small>
            )}
          </div>
        );
      })}
      <button className="primary" disabled={pendiente} type="submit">
        {pendiente ? 'Guardando…' : boton}
      </button>
      {errores.general && (
        <p className="error-campo" role="alert">
          {errores.general}
        </p>
      )}
      {guardado && <p role="status">Cambios guardados.</p>}
    </form>
  );
}
