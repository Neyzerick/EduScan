export function Paisaje() {
  return (
    <svg
      aria-hidden="true"
      className="landscape"
      viewBox="0 0 500 250"
      preserveAspectRatio="xMaxYMax meet"
    >
      <defs>
        <linearGradient id="mist">
          <stop stopColor="#e1f3ff" />
          <stop offset="1" stopColor="#e1f3ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="354" cy="84" r="52" fill="#ffcf62" />
      <path
        fill="white"
        d="M124 81a19 19 0 0 1 24-20 31 31 0 0 1 60 7 17 17 0 0 1 18 13zM414 44a14 14 0 0 1 17-10 22 22 0 0 1 43 1l16 9"
      />
      <path
        fill="#8dc2e3"
        d="M0 226 117 132 153 146 224 54 256 80 273 69 375 158 438 105 500 146V250H0Z"
      />
      <path
        fill="#faffff"
        d="M167 128 224 54 256 80 273 69 335 123 286 97 295 117 255 90 226 117 230 80 194 124 194 108Z"
      />
      <path
        fill="#588ec4"
        d="M224 54 255 90 226 117 232 84 209 143 152 174 213 104ZM273 69 335 123 356 141 282 110 295 117 286 97Z"
      />
      <path fill="#48969c" d="M0 205Q110 131 244 175T500 119V250H0" />
      {Array.from({ length: 32 }, (_, i) => {
        const x = i * 16,
          y = 177 + Math.sin(i * 0.35) * 17 - (i > 23 ? (i - 23) * 5 : 0);
        return (
          <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
            <rect
              width="16"
              height="70"
              fill={['#ffe2a3', '#eaa078', '#f8bf84', '#f9f2da'][i % 4]}
            />
            <path d="M-2 1L8 -6L18 1" fill="#b55a4c" />
            <path
              stroke="#48638a"
              strokeWidth="3"
              d="M5 6v5m6-5v5M5 16v5m6-5v5"
            />
          </g>
        );
      })}
      <path fill="#087e89" d="M0 175Q125 185 256 222T500 182V250H0Z" />
      <path fill="#17527a" d="M0 218Q120 256 244 238T500 196V250H0" />
      <path stroke="#153b60" strokeWidth="3" d="M54 131 500 2M65 136 500 11" />
      {[
        [353, 50, 1],
        [137, 111, 0.54],
      ].map(([x, y, s]) => (
        <g
          key={x}
          transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}
        >
          <path
            stroke="#193653"
            strokeWidth="6"
            fill="none"
            d="M-14 5 14 -4M0 0v16l12 12v6"
          />
          <rect x="-25" y="30" width="76" height="66" rx="17" fill="#f37533" />
          <rect x="-21" y="36" width="68" height="39" rx="10" fill="#183a5c" />
          <path d="M-17 42H0L-14 68ZM5 42H25L8 69H5Z" fill="#6199be" />
          <path d="M2 36v40m27-40v40" stroke="#ef843d" strokeWidth="4" />
          <rect x="-12" y="92" width="51" height="6" rx="3" fill="#183a5c" />
          <path stroke="#fff4c6" strokeWidth="3" d="M-13 84H39" />
        </g>
      ))}
      <rect width="135" height="250" fill="url(#mist)" />
    </svg>
  );
}
