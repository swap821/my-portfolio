import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { GAGOS_REPO, SEATS } from './data';
import { CASCADE_MS, EXAMPLE_REQUEST, MEMBRANE_TINT, PHASES, REFUSED, RETRACT_MS, STOPPED, phaseIndex } from './lifecycle';
import { NERVES, SEAT_T, branchEnd, branchPoint, makeOrganism, nerveAt, seatPoint, spineAt, toHex } from './organism';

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
   three-quarter view, and driven through the same life cycle with CSS. Used
   on phones, with reduced motion, without WebGL and while the 3D view loads. */
const VB_W = 560;
const VB_H = 740;
const YAW = -0.7;
const project = ([x, y, z]) => {
  const X = x * Math.cos(YAW) + z * Math.sin(YAW);
  const D = -x * Math.sin(YAW) + z * Math.cos(YAW);
  return [VB_W / 2 + X * 150, 40 + (1.95 - y) * 150, D];
};
const pathOf = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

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
  const ribs = [];
  for (let k = 0; k < 22; k += 1) ribs.push(project(spineAt(0.02 + k * 0.045)));
  const nerves = NERVES.map((n) => {
    const pts = [];
    for (let t = 0; t <= 1.0001; t += 0.05) pts.push(project(nerveAt(n, t)));
    return pathOf(pts);
  });
  const seats = SEAT_T.map((_, i) => project(seatPoint(i)));
  const branches = {};
  [1, 2, 4, 5].forEach((s) => {
    const pts = [];
    for (let t = 0; t <= 1.0001; t += 0.05) pts.push(project(branchPoint(s, t)));
    branches[s] = { d: pathOf(pts), end: project(branchEnd(s)) };
  });
  const membrane = project([0, -0.15, -0.1]);
  return { dots, stars, spinePath: pathOf(spine), ribs, nerves, seats, branches, membrane };
})();

/* Keeps a branch on screen for the 380 ms it takes to retract. */
function useLingering(branches) {
  const [shown, setShown] = useState(branches);
  useEffect(() => {
    setShown((prev) => [
      ...branches,
      ...prev.filter((p) => !branches.some((b) => b.seat === p.seat)).map((p) => ({ ...p, leaving: true })),
    ]);
    const t = setTimeout(() => setShown(branches), RETRACT_MS);
    return () => clearTimeout(t);
  }, [branches]);
  return shown;
}

function BeingDrawing({ scene, arrivalKey, selected, onSelect, calm }) {
  const membrane = scene.membrane || 'clear';
  const branches = useLingering(scene.branches);
  const focus = scene.branches.length ? scene.branches[scene.branches.length - 1].seat : null;
  const [mx, my] = DRAWN.membrane;
  return (
    <svg
      className={`gx-draw gx-m--${membrane}${scene.hold ? ' is-held' : ''}${scene.attention ? ' is-attending' : ''}`}
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      role="img"
      aria-labelledby="gx-draw-title"
    >
      <title id="gx-draw-title">
        The GAGOS being: a brain made of coloured points above a segmented spine. Each numbered vertebra seats one stage of
        GAGOS. Surfaces grow out of the vertebrae on nerves while work happens and are reabsorbed when it ends.
      </title>
      <defs>
        <radialGradient id="gx-halo">
          <stop offset="0" stopColor={MEMBRANE_TINT[membrane]} stopOpacity="0.36" />
          <stop offset="1" stopColor={MEMBRANE_TINT[membrane]} stopOpacity="0" />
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
        <linearGradient id="gx-branch" x1="0" y1="0" x2="1" y2="0">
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

      <g className="gx-body" key={arrivalKey}>
        <ellipse className="gx-halo" cx={VB_W / 2} cy={170} rx="230" ry="200" fill="url(#gx-halo)" />

        <g className="gx-nerves gx-arrive gx-arrive--3" stroke="url(#gx-nerve)">
          {DRAWN.nerves.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>

        <g className="gx-arrive gx-arrive--2">
          <path className="gx-cord" d={DRAWN.spinePath} stroke="url(#gx-spine)" />
          <g className="gx-ribs">
            {DRAWN.ribs.map(([x, y], i) => (
              <ellipse key={i} cx={x} cy={y} rx={13 - i * 0.25} ry="3.2" />
            ))}
          </g>
        </g>

        <g className="gx-brain gx-arrive gx-arrive--1">
          {DRAWN.dots.map((p, i) => (
            <circle key={i} cx={p.sx.toFixed(1)} cy={p.sy.toFixed(1)} r={p.d > 0 ? 2.3 : 1.7} fill={p.c} opacity={p.d > 0 ? 0.95 : 0.55} />
          ))}
        </g>
      </g>

      {/* the sovereign membrane closes around the body when work is held or stopped */}
      <ellipse className="gx-membrane" cx={mx} cy={my} rx="205" ry="345" stroke={MEMBRANE_TINT[membrane]} />

      {/* temporary branches: a nerve grows from its vertebra and a surface opens at its end */}
      {branches.map((b) => {
        const g = DRAWN.branches[b.seat];
        const [ex, ey] = g.end;
        const w = 150;
        const x = Math.min(ex - 4, VB_W - w - 6);
        const order = Math.max(0, scene.branches.findIndex((s) => s.seat === b.seat));
        return (
          <g
            key={b.seat}
            className={`gx-branch${b.leaving ? ' is-leaving' : ''}${b.seat === focus ? ' is-focus' : ''}`}
            style={{ '--gx-delay': `${order * CASCADE_MS}ms` }}
          >
            <path className="gx-branch__nerve" d={g.d} pathLength="1" stroke="url(#gx-branch)" />
            {b.working && !b.leaving && !calm && !scene.hold &&
              [0, 1, 2].map((k) => (
                <circle key={k} className="gx-bead" r="3.6">
                  <animateMotion dur="2s" begin={`${(k * 2) / 3}s`} repeatCount="indefinite" path={g.d} />
                </circle>
              ))}
            <g className="gx-branch__surface">
              <rect x={x} y={ey - 24} width={w} height="44" rx="10" />
              <text className="k" x={x + 12} y={ey - 9}>
                {String(b.seat + 1).padStart(2, '0')} · {b.kind}
              </text>
              <text className="t" x={x + 12} y={ey + 9}>
                {b.label}
              </text>
            </g>
          </g>
        );
      })}

      {SEATS.map((p, i) => {
        const [x, y] = DRAWN.seats[i];
        const state = scene.seats[i] || 'empty';
        const on = selected === p.id;
        return (
          <g
            key={p.id}
            className={`gx-seat gx-s--${state}${on ? ' on' : ''}`}
            transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
            onClick={() => onSelect(p.id)}
            aria-hidden="true"
          >
            <circle className="pulse" r="15" />
            <circle className="ring" r="13" />
            <text>{p.n}</text>
            {(scene.receipts || []).includes(i) && <circle className="gx-receipt" cx="17" cy="-11" r="4.5" />}
          </g>
        );
      })}
    </svg>
  );
}

/* The example life cycle: plays once when the section comes into view, waits
   at the permission step for the visitor's own choice, and can be stopped,
   paused or stepped through at any time. */
function useLifeCycle(sectionRef) {
  const calm = prefersLessMotion();
  const [cur, setCur] = useState('rest');
  const [playing, setPlaying] = useState(false);
  const [arrivalKey, setArrivalKey] = useState(0);
  const started = useRef(false);

  const scene = cur === 'refused' ? REFUSED : cur === 'stopped' ? STOPPED : PHASES[phaseIndex(cur)];

  const from = (id, play) => {
    if (id === 'arrival') setArrivalKey((k) => k + 1);
    setCur(id);
    setPlaying(play);
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (calm || !el || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          from('arrival', true);
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [sectionRef, calm]);

  useEffect(() => {
    if (!playing) return undefined;
    if (cur === 'refused') {
      const t = setTimeout(() => setPlaying(false), 2600);
      return () => clearTimeout(t);
    }
    const i = phaseIndex(cur);
    const phase = PHASES[i];
    if (!phase || !phase.ms) return undefined;
    const t = setTimeout(() => {
      if (i + 1 < PHASES.length) setCur(PHASES[i + 1].id);
      else setPlaying(false);
    }, phase.ms);
    return () => clearTimeout(t);
  }, [cur, playing]);

  const ended = !playing && (cur === 'reabsorption' || cur === 'refused' || cur === 'stopped');
  return {
    scene,
    cur,
    playing,
    ended,
    arrivalKey,
    calm,
    play: () => (ended || cur === 'rest' ? from('arrival', true) : setPlaying(true)),
    pause: () => setPlaying(false),
    jump: (id) => from(id, false),
    decide: (allow) => setCur(allow ? 'working' : 'refused'),
    stop: () => from('stopped', false),
  };
}

function LifeCycle({ life }) {
  const { scene, cur, playing, ended } = life;
  const at = phaseIndex(cur);
  const overlay = cur === 'refused' || cur === 'stopped';
  return (
    <div className="gx-life">
      <div className="gx-life__bar">
        <button type="button" className="rc-btn rc-btn--sm gx-btn--primary" onClick={playing ? life.pause : life.play}>
          {playing ? 'Pause' : ended || cur === 'rest' ? 'Play the life cycle' : 'Resume'}
        </button>
        <ol className="gx-phases" aria-label="The life cycle, step by step">
          {PHASES.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                className={`gx-phase${i === at ? ' is-now' : ''}${at > i || (overlay && i < phaseIndex('permission')) ? ' is-done' : ''}`}
                aria-current={i === at ? 'step' : undefined}
                onClick={() => life.jump(p.id)}
              >
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                {p.label}
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="gx-stop" onClick={life.stop} aria-pressed={cur === 'stopped'}>
          <span aria-hidden="true" />
          Stop
        </button>
      </div>

      <div className={`gx-life__now gx-m--${scene.membrane || 'clear'}`} aria-live="polite">
        <p className="gx-life__status">
          <span className="gx-dot" aria-hidden="true" />
          {scene.status}
          <span className="gx-life__phase">{overlay ? scene.label : `${String(at + 1).padStart(2, '0')} · ${scene.label}`}</span>
        </p>
        <p className="gx-life__say">{scene.say}</p>
        {cur === 'permission' && (
          <div className="gx-life__ask">
            <button type="button" className="rc-btn rc-btn--sm gx-btn--primary" onClick={() => life.decide(true)}>
              Allow once
            </button>
            <button type="button" className="rc-btn rc-btn--sm gx-btn" onClick={() => life.decide(false)}>
              Don't allow
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Being() {
  const sectionRef = useRef(null);
  const [selected, setSelected] = useState(SEATS[0].id);
  const life = useLifeCycle(sectionRef);
  const { scene } = life;
  const seat = SEATS.find((p) => p.id === selected);
  const threeD = useThreeD();
  const flat = (
    <BeingDrawing scene={scene} arrivalKey={life.arrivalKey} selected={selected} onSelect={setSelected} calm={life.calm} />
  );

  return (
    <section id="gagos" ref={sectionRef} className="rc-section gx" aria-labelledby="gx-h">
      <div className="rc-wrap">
        <p className="gx-eyebrow">LAB-00 · The team lab · My north star</p>
        <h2 id="gx-h" className="rc-h2">GAGOS, the living mind</h2>
        <p className="rc-lead">
          GAGOS is an AI agent runtime I've built on my own in Python since June 2026. It's an alpha research
          prototype. AI models can suggest actions, but they never get to act on their own authority. This being is
          the design I'm building as GAGOS's official frontend: a brain made of points, a spine whose vertebrae seat
          each stage of the work, and surfaces that grow out of the spine while work happens and are reabsorbed when
          it ends. Watch an example request go through its life cycle.
        </p>

        <div className="gx-vessel" data-membrane={scene.membrane || undefined}>
          <div className="gx-grid">
            <div className="gx-stage">
              <p className="gx-request">
                <span>Example request</span>
                {EXAMPLE_REQUEST}
              </p>
              {threeD ? (
                <StageBoundary fallback={flat}>
                  <Suspense fallback={flat}>
                    <Being3D scene={scene} arrivalKey={life.arrivalKey} selected={selected} onSelect={setSelected} />
                  </Suspense>
                </StageBoundary>
              ) : (
                flat
              )}
            </div>
            <div className="gx-panel">
              <ul className="gx-seats" aria-label="The GAGOS stages, one for each vertebra">
                {SEATS.map((p, i) => {
                  const state = scene.seats[i] || 'empty';
                  return (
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
                        <span className={`gx-seatbtn__s gx-s--${state}`}>
                          {state === 'empty' ? '' : state}
                        </span>
                      </button>
                    </li>
                  );
                })}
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
          <LifeCycle life={life} />
        </div>
        <p className="gx-caption">
          An example life cycle drawn for this site, following GAGOS's frontend design: its phases, seat states, nerve
          timings and the permission and stop overlays. In GAGOS itself, the Living Mirror only ever shows real
          backend state.
        </p>
      </div>
    </section>
  );
}
