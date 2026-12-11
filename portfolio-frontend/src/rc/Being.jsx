import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ACTIONS, GAGOS_REPO, SEATS } from './data';
import { NERVES, SEAT_T, makeOrganism, nerveAt, seatPoint, spineAt, toHex } from './organism';

const FLAG_COLOURS = { green: '#2fd27a', yellow: '#ffd23f', red: '#ff5a52' };
const FLAG_WORDS = {
  green: 'GREEN: runs automatically',
  yellow: 'YELLOW: waits for a human yes',
  red: 'RED: blocked',
};
// The demo's three steps light these seats in turn.
const STEP_SEATS = ['clerk', 'council', 'gateway'];

const Being3D = lazy(() => import('./Being3D'));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/* The 3D being loads only on wide screens with motion allowed and WebGL.
   Phones, reduced motion and old devices keep the light SVG drawing. */
function useThreeD() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
    if (!mq) return undefined;
    const check = () => setOk(mq.matches && hasWebGL());
    check();
    mq.addEventListener?.('change', check);
    return () => mq.removeEventListener?.('change', check);
  }, []);
  return ok;
}

class StageBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function prefersLessMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/* The light being: the same organism, drawn once as SVG from a fixed
   three-quarter view. Used on phones, with reduced motion, without WebGL and
   while the 3D view loads. */
const VB_W = 560;
const VB_H = 740;
const YAW = -0.7;
const project = ([x, y, z]) => {
  const X = x * Math.cos(YAW) + z * Math.sin(YAW);
  const D = -x * Math.sin(YAW) + z * Math.cos(YAW);
  return [VB_W / 2 + X * 150, 40 + (1.95 - y) * 150, D];
};

const DRAWN = (() => {
  const o = makeOrganism({ brain: 950, spine: 0, perNerve: 0, stars: 90 });
  const dots = [];
  for (let i = 0; i < o.brain.pos.length; i += 3) {
    const [sx, sy, d] = project(o.brain.pos.slice(i, i + 3));
    dots.push({ sx, sy, d, c: toHex(o.brain.col.slice(i, i + 3)) });
  }
  dots.sort((a, b) => a.d - b.d);
  const stars = [];
  for (let i = 0; i < o.stars.length; i += 3) {
    stars.push({ sx: ((o.stars[i] + 13) / 26) * VB_W, sy: ((o.stars[i + 1] + 9) / 18) * VB_H, r: 0.6 + ((i / 3) % 3) * 0.35 });
  }
  const spine = [];
  for (let t = 0; t <= 1.0001; t += 0.02) spine.push(project(spineAt(t)));
  const spinePath = spine.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const ribs = [];
  for (let k = 0; k < 22; k += 1) ribs.push(project(spineAt(0.02 + k * 0.045)));
  const nerves = NERVES.map((n) => {
    const pts = [];
    for (let t = 0; t <= 1.0001; t += 0.05) pts.push(project(nerveAt(n, t)));
    return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  });
  const seats = SEAT_T.map((_, i) => project(seatPoint(i)));
  return { dots, stars, spinePath, ribs, nerves, seats };
})();

function BeingDrawing({ selected, onSelect, lit, flag }) {
  const seatIndex = SEATS.findIndex((p) => p.id === selected);
  const seat = SEATS[seatIndex];
  const [tx, ty] = DRAWN.seats[seatIndex];
  return (
    <svg className="gx-draw" viewBox={`0 0 ${VB_W} ${VB_H}`} role="img" aria-labelledby="gx-draw-title">
      <title id="gx-draw-title">
        The GAGOS being: a brain made of coloured points above a segmented spine. Each numbered vertebra seats one stage of
        GAGOS, and nerves fan out below.
      </title>
      <defs>
        <radialGradient id="gx-halo">
          <stop offset="0" stopColor={flag ? FLAG_COLOURS[flag] : '#7bf5fb'} stopOpacity="0.34" />
          <stop offset="1" stopColor={flag ? FLAG_COLOURS[flag] : '#7bf5fb'} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gx-spine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9bcff" />
          <stop offset="1" stopColor="#7bf5fb" />
        </linearGradient>
        <linearGradient id="gx-nerve" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9bcff" />
          <stop offset="0.55" stopColor="#c6f04a" />
          <stop offset="1" stopColor="#7bf5fb" />
        </linearGradient>
      </defs>

      <g className="gx-stars">
        {DRAWN.stars.map((st, i) => (
          <circle key={i} cx={st.sx} cy={st.sy} r={st.r} />
        ))}
      </g>

      <ellipse className="gx-halo" cx={VB_W / 2} cy={170} rx="230" ry="200" fill="url(#gx-halo)" />

      <g className="gx-nerves" stroke="url(#gx-nerve)">
        {DRAWN.nerves.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>

      <path className="gx-cord" d={DRAWN.spinePath} stroke="url(#gx-spine)" />
      <g className="gx-ribs">
        {DRAWN.ribs.map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={13 - i * 0.25} ry="3.2" />
        ))}
      </g>

      <g className="gx-brain">
        {DRAWN.dots.map((p, i) => (
          <circle key={i} cx={p.sx.toFixed(1)} cy={p.sy.toFixed(1)} r={p.d > 0 ? 2.3 : 1.7} fill={p.c} opacity={p.d > 0 ? 0.95 : 0.55} />
        ))}
      </g>

      {/* the selected stage materialises as a tab beside its vertebra */}
      <g className="gx-tab" key={selected}>
        <path d={`M${tx + 16},${ty} C${tx + 60},${ty} ${tx + 62},${ty - 26} ${tx + 104},${ty - 26}`} />
        <rect x={tx + 104} y={ty - 44} width="160" height="36" rx="10" />
        <text x={tx + 116} y={ty - 22}>
          {seat.short}
        </text>
      </g>

      {SEATS.map((p, i) => {
        const [x, y] = DRAWN.seats[i];
        const on = selected === p.id;
        return (
          <g
            key={p.id}
            className={`gx-seat${on ? ' on' : ''}${lit.includes(p.id) ? ' lit' : ''}`}
            transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
            onClick={() => onSelect(p.id)}
            aria-hidden="true"
          >
            <circle className="pulse" r="15" />
            <circle className="ring" r="13" />
            <text>{p.n}</text>
          </g>
        );
      })}
    </svg>
  );
}

function TrustDemo({ setFlag, setLit }) {
  const [actionId, setActionId] = useState(null);
  const [shown, setShown] = useState(0);
  const [decision, setDecision] = useState(null);
  const timers = useRef([]);
  const action = ACTIONS.find((a) => a.id === actionId);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const start = (a) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setActionId(a.id);
    setDecision(null);
    setFlag(null);
    if (prefersLessMotion()) {
      setShown(a.steps.length);
      setLit(STEP_SEATS);
      setFlag(a.flag);
      return;
    }
    setShown(0);
    setLit(['request']);
    a.steps.forEach((_, i) => {
      timers.current.push(
        setTimeout(() => {
          setShown(i + 1);
          setLit(['request', ...STEP_SEATS.slice(0, i + 1)]);
          if (i === a.steps.length - 1) setFlag(a.flag);
        }, 520 * (i + 1)),
      );
    });
  };

  const done = action && shown === action.steps.length;

  return (
    <div className="rc-demo gx-demo">
      <div>
        <h3 style={{ margin: '0 0 6px', fontSize: 20 }}>Try the trust gate</h3>
        <p className="rc-lead" style={{ fontSize: 15, marginBottom: 14 }}>
          Ask GAGOS to do something. The signal travels down the spine, and the glow around the brain shows its trust level.
        </p>
        <div className="rc-actions">
          {ACTIONS.map((a) => (
            <button
              key={a.id}
              type="button"
              className="rc-action gx-action"
              aria-pressed={actionId === a.id}
              onClick={() => start(a)}
            >
              {a.label}
              <span aria-hidden="true">→</span>
            </button>
          ))}
        </div>
        <p className="rc-note">
          These are examples of GAGOS's rules, shown step by step. They are not a recording of a live run.
        </p>
      </div>

      <div className="rc-console gx-console" aria-live="polite">
        {!action && <span style={{ color: 'var(--ink-3)' }}>Waiting for a request…</span>}
        {action && (
          <>
            <ol>
              {action.steps.slice(0, shown).map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            {done && (
              <>
                <span className={`rc-flag rc-flag--${action.flag}`}>{FLAG_WORDS[action.flag]}</span>
                <p>{decision ? action[decision] : action.result}</p>
                {action.flag === 'yellow' && !decision && (
                  <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                    <button
                      type="button"
                      className="rc-btn rc-btn--sm gx-btn--primary"
                      onClick={() => {
                        setDecision('approved');
                        setFlag('green');
                      }}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="rc-btn rc-btn--sm gx-btn"
                      onClick={() => {
                        setDecision('denied');
                        setFlag('red');
                      }}
                    >
                      Deny
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function Being() {
  const [selected, setSelected] = useState(SEATS[0].id);
  const [flag, setFlag] = useState(null);
  const [lit, setLit] = useState([]);
  const seat = SEATS.find((p) => p.id === selected);
  const threeD = useThreeD();
  const flat = <BeingDrawing selected={selected} onSelect={setSelected} lit={lit} flag={flag} />;

  return (
    <section id="gagos" className="rc-section gx" aria-labelledby="gx-h">
      <div className="rc-wrap">
        <p className="gx-eyebrow">LAB-00 · The team lab · My north star</p>
        <h2 id="gx-h" className="rc-h2">GAGOS, the living mind</h2>
        <p className="rc-lead">
          GAGOS is an AI agent runtime I've built on my own in Python since June 2026. It's an alpha research
          prototype. AI models can suggest actions, but they never get to act on their own authority. Its interface
          shows the system as a living being: a brain made of points, and a spine whose vertebrae seat each stage of
          the work. Pick a vertebra to see what it does.
        </p>

        <div className="gx-vessel" data-flag={flag || undefined}>
          <div className="gx-grid">
            <div className="gx-stage">
              {threeD ? (
                <StageBoundary fallback={flat}>
                  <Suspense fallback={flat}>
                    <Being3D selected={selected} onSelect={setSelected} lit={lit} flag={flag} />
                  </Suspense>
                </StageBoundary>
              ) : (
                flat
              )}
              <p className="gx-caption">Drawn for this site in GAGOS's own visual style. It isn't a live GAGOS run.</p>
            </div>
            <div className="gx-panel">
              <ul className="gx-seats" aria-label="The GAGOS stages, one for each vertebra">
                {SEATS.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      className="gx-seatbtn"
                      aria-pressed={selected === p.id}
                      onClick={() => setSelected(p.id)}
                    >
                      <span className="gx-seatbtn__n" aria-hidden="true">
                        {p.n}
                      </span>
                      <span>
                        <span className="gx-seatbtn__t">{p.gagos}</span>
                        <span className="gx-seatbtn__g">{p.organ}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="gx-detail" aria-live="polite">
                <span className="gx-mono">{seat.organ}</span>
                <h3>{seat.gagos}</h3>
                <p>{seat.plain}</p>
              </div>
              <a className="rc-btn rc-btn--sm gx-btn" href={GAGOS_REPO} target="_blank" rel="noreferrer">
                Read the code on GitHub
              </a>
            </div>
          </div>
        </div>

        <TrustDemo setFlag={setFlag} setLit={setLit} />
      </div>
    </section>
  );
}
