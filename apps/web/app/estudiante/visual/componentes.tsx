import type { ComponentProps, ReactNode } from 'react';
import { Killa, type Gesto } from './killa';
import s from './sistema.module.css';

export function Boton({
  variante = 'principal',
  className = '',
  ...props
}: ComponentProps<'button'> & { variante?: 'principal' | 'suave' }) {
  return (
    <button
      type="button"
      className={[s.boton, s[variante], className].join(' ')}
      {...props}
    />
  );
}
export function Tarjeta({ children }: { children: ReactNode }) {
  return <section className={s.tarjeta}>{children}</section>;
}
export function Mensaje({
  gesto,
  children,
  id,
}: {
  gesto: Gesto;
  children: ReactNode;
  id?: string;
}) {
  return (
    <div id={id} className={s.mensaje} data-gesto={gesto} role="status">
      <span className={s.cara}>
        <Killa gesto={gesto} />
      </span>
      <div>{children}</div>
    </div>
  );
}
export function CampoNumerico({
  etiqueta,
  unidad,
  error,
  id,
  ...props
}: ComponentProps<'input'> & {
  id: string;
  etiqueta: string;
  unidad: string;
  error?: string;
}) {
  return (
    <div className={s.campo}>
      <label htmlFor={id}>{etiqueta}</label>
      <div className={s.entrada}>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          required
          placeholder="?"
          aria-invalid={!!error}
          aria-describedby={error ? id + '-error' : undefined}
          {...props}
        />
        <span data-unidad>{unidad}</span>
      </div>
      {error && (
        <Mensaje gesto="pista" id={id + '-error'}>
          {error}
        </Mensaje>
      )}
    </div>
  );
}
