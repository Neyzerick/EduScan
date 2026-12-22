import s from './tejido.module.css';
export function Tejido({
  partes,
  seleccion,
  cambiar,
  bloqueado,
}: {
  partes: number;
  seleccion: number[];
  cambiar: (valores: number[]) => void;
  bloqueado: boolean;
}) {
  return (
    <div className={s.tejido} role="group" aria-label="Franjas del tejido">
      {Array.from({ length: partes }, (_, i) => {
        const activa = seleccion.includes(i);
        return (
          <button
            key={i}
            type="button"
            aria-pressed={activa}
            aria-label={'Franja ' + (i + 1) + ' de ' + partes}
            onClick={() =>
              cambiar(
                activa ? seleccion.filter((n) => n !== i) : [...seleccion, i],
              )
            }
            disabled={bloqueado}
          >
            <svg
              viewBox="0 0 60 152"
              preserveAspectRatio="none"
              width="100%"
              aria-hidden="true"
            >
              <path
                d="M0 8H60M0 144H60M0 19H60M0 133H60"
                stroke="currentColor"
                strokeWidth="5"
              />
              <path
                fill="currentColor"
                d="M0 35L15 25 30 35 45 25 60 35V45L45 35 30 45 15 35 0 45ZM0 107L15 117 30 107 45 117 60 107V117L45 127 30 117 15 127 0 117Z"
              />
              <path d="M30 46L60 76 30 106 0 76Z" fill="currentColor" />
              <path d="M30 56L50 76 30 96 10 76Z" fill="var(--centro)" />
              {activa ? (
                <path
                  d="M20 76L27 83 40 68"
                  fill="none"
                  stroke="white"
                  strokeWidth="5"
                />
              ) : (
                <circle cx="30" cy="76" r="5" fill="currentColor" />
              )}
            </svg>
          </button>
        );
      })}
    </div>
  );
}
