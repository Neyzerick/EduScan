import { useId } from 'react';

export type Gesto = 'saludo' | 'pista' | 'logro';

export function Killa({ gesto = 'saludo' }: { gesto?: Gesto }) {
  const tejido = useId();
  return (
    <svg
      viewBox="0 0 240 248"
      width="100%"
      aria-hidden="true"
      fill="none"
      stroke="#482942"
      strokeWidth="4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <pattern
          id={tejido}
          width="32"
          height="26"
          patternUnits="userSpaceOnUse"
        >
          <rect width="32" height="26" fill="#e23c50" stroke="none" />
          <path d="M0 13 16 1 32 13 16 25Z" fill="#ffc942" stroke="none" />
          <path d="M8 13 16 6 24 13 16 20Z" fill="#03516a" stroke="none" />
          <path d="M0 2V24M32 2V24" stroke="#2bdfcf" strokeWidth="5" />
          <circle cx="16" cy="13" r="3" fill="#fff7bd" stroke="none" />
        </pattern>
      </defs>
      <path d="M46 244Q50 207 90 188H150Q190 207 194 244Z" fill="#e13e55" />
      <path
        d="M60 216Q120 244 180 216L187 227Q120 257 53 227Z"
        fill="#0ec9bc"
        strokeWidth="3"
      />
      <path
        d="M77 190Q120 211 163 190L171 210Q120 236 69 210Z"
        fill="#ffbc35"
      />
      <g transform={gesto === 'pista' ? 'rotate(-7 120 126)' : undefined}>
        {[false, true].map((lado) => (
          <g
            key={String(lado)}
            transform={lado ? 'translate(240) scale(-1 1)' : undefined}
          >
            <path d="M49 103C17 78 21 7 35 9Q61 13 83 77" fill="#fff7e2" />
            <path
              d="M54 83Q33 53 38 26Q58 42 69 77"
              fill="#ffafa3"
              stroke="none"
            />
          </g>
        ))}
        <path
          d="M44 111C14 117 22 145 28 149Q13 170 41 181Q44 202 77 199Q90 211 120 207Q150 211 163 199Q196 202 199 181Q227 170 212 149C218 145 226 117 196 111Q121 21 44 111"
          fill="#fff9ed"
        />
        <path
          d="M42 171Q56 193 82 187Q119 211 158 187Q184 193 198 171Q186 200 161 195Q142 206 120 202Q96 206 79 195Q54 200 42 171"
          fill="#f7d6ae"
          stroke="none"
        />
        <ellipse
          cx="120"
          cy="163"
          rx="38"
          ry="30"
          fill="#ffe2c3"
          stroke="none"
        />
        {[false, true].map((lado) => (
          <g
            key={String(lado)}
            transform={lado ? 'translate(240) scale(-1 1)' : undefined}
          >
            <ellipse
              cx="58"
              cy="159"
              rx="14"
              ry="8"
              fill="#ffb4a0"
              stroke="none"
            />
            {gesto === 'logro' || (gesto === 'pista' && lado) ? (
              <path d="M59 141Q74 119 87 141" strokeWidth="7" />
            ) : (
              <>
                <ellipse cx="74" cy="135" rx="14" ry="18" fill="#312135" />
                <path
                  d="M64 141Q74 154 84 141"
                  stroke="#b97132"
                  strokeWidth="5"
                />
                <circle cx="70" cy="128" r="6" fill="white" stroke="none" />
                <circle cx="81" cy="136" r="3" fill="white" stroke="none" />
              </>
            )}
            <path d="M63 110Q70 103 79 106" strokeWidth="3" />
          </g>
        ))}
        <path d="M110 151Q120 146 130 151Q120 168 110 151Z" fill="#703544" />
        {gesto === 'logro' && (
          <path d="M102 169Q120 204 138 169Z" fill="#f77678" />
        )}
        <path d="M120 159V165Q110 177 100 165M120 165Q130 177 140 165" />
        <path
          d="M30 103Q39 41 120 29Q201 41 210 103Q120 54 30 103Z"
          fill="#e93851"
        />
        <path d="M50 66Q120 22 190 66" stroke="#ffbb32" strokeWidth="7" />
        <path
          d="M30 79Q120 26 210 79L214 105Q120 54 26 105Z"
          fill={'url(#' + tejido + ')'}
        />
        <path d="M30 104Q120 54 210 104" stroke="#008a91" strokeWidth="6" />
        <path
          d="M100 28Q88 13 107 12Q114 -4 126 9Q145 5 141 21Q149 33 131 36H110Q95 39 100 28"
          fill="#ff4251"
        />
        <path
          d="M92 88Q95 108 117 93Q133 107 148 88"
          fill="#fff9ed"
          strokeWidth="3"
        />
        {[false, true].map((lado) => (
          <g
            key={String(lado)}
            transform={lado ? 'translate(240) scale(-1 1)' : undefined}
          >
            <path d="M31 101L18 177" stroke="#ee3757" strokeWidth="9" />
            <path
              d="M31 101L18 177"
              stroke="#ffc347"
              strokeDasharray="3 8"
              strokeWidth="7"
            />
            <path d="M5 204Q4 176 18 175Q32 176 32 204Z" fill="#ffbb2e" />
            <path d="M17 185V203" stroke="#009c9e" strokeWidth="6" />
            <circle cx="18" cy="176" r="8" fill="#ed4054" />
          </g>
        ))}
      </g>
    </svg>
  );
}
