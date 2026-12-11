// Side views of the team's cars, drawn in code. Each class has its own shape.
// viewBox 0 0 480 140, ground at y 134, every car faces right.

const wheel = (x, r = 22) => ({ x, y: 134 - r, r });

const GT3_BODY =
  'M36 112 L36 84 Q38 76 52 74 L118 70 Q150 50 196 44 L262 42 Q300 44 334 66 L404 74 Q440 80 450 96 L456 108 L456 114 L404 114 A30 30 0 0 0 340 114 L148 114 A30 30 0 0 0 84 114 Z';
const GT3_LOWER =
  'M36 104 L456 104 L456 114 L404 114 A30 30 0 0 0 340 114 L148 114 A30 30 0 0 0 84 114 L36 114 Z';
const GT3_GLASS = 'M164 66 Q186 52 208 50 L256 49 Q282 51 304 66 Z';

const P2 = {
  body: 'M28 112 L28 86 L104 82 Q180 80 212 78 Q228 56 262 54 Q300 54 318 76 L352 74 Q384 62 414 74 Q446 88 460 104 L462 114 L418 114 A28 28 0 0 0 362 114 L140 114 A30 30 0 0 0 80 114 Z',
  lower:
    'M28 106 L462 106 L462 114 L418 114 A28 28 0 0 0 362 114 L140 114 A30 30 0 0 0 80 114 L28 114 Z',
  glass: 'M222 76 Q238 60 262 59 Q292 60 306 76 Z',
  fin: 'M104 82 L232 62 L240 66 L120 84 Z',
  stripe: 'M44 92 L450 92 L456 100 L44 100 Z',
  wing: 'M22 58 L92 58 L92 64 L22 66 Z M22 58 L28 58 L28 86 L22 86 Z',
  light: 'M446 90 L458 98 L450 99 Z',
  wheels: [wheel(110, 24), wheel(390)],
  num: [180, 90],
};

const SHAPES = {
  gt3: {
    body: GT3_BODY,
    lower: GT3_LOWER,
    glass: GT3_GLASS,
    stripe: 'M60 88 L440 88 L446 96 L60 96 Z',
    wing: 'M30 44 L104 42 L104 50 L30 52 Z M60 52 L66 52 L72 74 L64 74 Z',
    light: 'M440 84 L452 90 L446 92 Z',
    lightFill: '#ffd23f',
    pillar: true,
    wheels: [wheel(116), wheel(372)],
    num: [250, 84],
  },
  p2: P2,
  data: { ...P2, rake: true },
  single: {
    body: 'M72 112 L72 96 L130 92 Q200 82 236 58 Q252 50 266 58 L276 74 L306 80 Q380 88 466 100 L468 108 L300 112 Z',
    lower: 'M72 106 L468 106 L468 110 L72 112 Z',
    glass: 'M276 66 A12 12 0 1 1 300 66 L300 78 L276 78 Z',
    stripe: 'M150 90 L440 98 L440 102 L150 98 Z',
    wing: 'M46 40 L110 40 L110 52 L46 54 Z M74 54 L82 54 L86 94 L78 94 Z M428 112 L476 110 L476 116 L428 118 Z',
    halo: 'M258 62 Q290 52 314 76',
    wheels: [wheel(112, 26), wheel(392)],
    num: [210, 84],
  },
  endurance: {
    body: 'M20 112 L20 80 L120 76 Q190 74 220 72 Q236 46 272 44 Q314 44 334 70 L360 70 Q394 52 426 66 Q456 82 466 102 L468 114 L424 114 A30 30 0 0 0 360 114 L146 114 A32 32 0 0 0 82 114 Z',
    lower:
      'M20 104 L468 104 L468 114 L424 114 A30 30 0 0 0 360 114 L146 114 A32 32 0 0 0 82 114 L20 114 Z',
    glass: 'M230 70 Q248 52 274 50 Q306 50 322 70 Z',
    fin: 'M70 78 L244 52 L254 56 L90 80 Z',
    stripe: 'M36 86 L456 86 L462 94 L36 94 Z',
    wing: 'M14 52 L80 50 L80 58 L14 60 Z M14 52 L20 52 L20 80 L14 80 Z',
    light: 'M440 80 L462 96 L456 98 L436 84 Z',
    tail: 'M20 84 L26 84 L26 102 L20 102 Z',
    wheels: [wheel(114, 26), wheel(392, 24)],
    num: [176, 88],
  },
  test: {
    body: GT3_BODY,
    lower: GT3_LOWER,
    glass: GT3_GLASS,
    wing: 'M30 44 L104 42 L104 50 L30 52 Z M60 52 L66 52 L72 74 L64 74 Z',
    camo: true,
    wheels: [wheel(116), wheel(372)],
    num: [250, 84],
  },
};

export default function Car({ kind = 'gt3', color = '#b994ff', number = '', className = '' }) {
  const s = SHAPES[kind] || SHAPES.gt3;
  const camoId = `camo-${number || kind}`;
  return (
    <svg className={`hq-car ${className}`} viewBox="0 0 480 140" aria-hidden="true" focusable="false">
      {s.camo && (
        <defs>
          <pattern
            id={camoId}
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(30)"
          >
            <rect width="40" height="40" fill="#d9d9d4" />
            <path d="M0 8 Q10 0 20 8 T40 8 L40 18 Q30 26 20 18 T0 18 Z" fill="#30333a" />
            <path d="M0 28 Q8 22 16 28 T32 28 L32 34 Q24 40 16 34 T0 34 Z" fill="#7d828b" />
          </pattern>
        </defs>
      )}
      <ellipse className="hq-car__shadow" cx="240" cy="134" rx="226" ry="6" />
      {s.wing && <path d={s.wing} fill="#2a2e35" />}
      <path d={s.body} fill={s.camo ? `url(#${camoId})` : '#e8e8e3'} />
      <path d={s.lower} fill="#2a2e35" />
      {s.stripe && <path d={s.stripe} fill={color} />}
      {s.fin && <path d={s.fin} fill="#d4d4cf" />}
      {s.glass && <path d={s.glass} fill="#2b3644" />}
      {s.pillar && <path d="M232 51 L232 66" stroke="#e8e8e3" strokeWidth="3" />}
      {s.halo && <path d={s.halo} fill="none" stroke="#2a2e35" strokeWidth="5" />}
      {s.tail && <path className="hq-car__tail" d={s.tail} fill="#ff3b28" />}
      {s.light && <path className="hq-car__light" d={s.light} fill={s.lightFill || '#f2f2ef'} />}
      {s.rake && (
        <g>
          <path d="M330 112 L330 70 L344 70 L344 112" fill="none" stroke="#9aa0a6" strokeWidth="2" />
          {[74, 82, 90, 98, 106].map((y) => (
            <g key={y} fill={color}>
              <circle cx="330" cy={y} r="2.4" />
              <circle cx="344" cy={y} r="2.4" />
            </g>
          ))}
        </g>
      )}
      {s.wheels.map((w) => (
        <g key={w.x} className="hq-car__wheel">
          <circle cx={w.x} cy={w.y} r={w.r} fill="#0c0d10" />
          <circle cx={w.x} cy={w.y} r={w.r * 0.58} fill="#3a3f47" />
          <circle cx={w.x} cy={w.y} r={w.r * 0.18} fill={color} />
        </g>
      ))}
      {number && (
        <g>
          <rect x={s.num[0] - 19} y={s.num[1] - 11} width="38" height="22" rx="3" fill={s.camo ? '#f2f2ef' : color} />
          <text
            x={s.num[0]}
            y={s.num[1] + 6}
            fontFamily="'JetBrains Mono', monospace"
            fontWeight="700"
            fontSize="15"
            textAnchor="middle"
            fill="#0b0c0e"
          >
            {number}
          </text>
        </g>
      )}
    </svg>
  );
}
