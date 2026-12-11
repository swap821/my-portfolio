import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ACTIONS, GAGOS_REPO, PARTS } from './data';

const FLAG_COLOURS = { green: '#2fd27a', yellow: '#ffd23f', red: '#ff5a52' };
const FLAG_WORDS = {
  green: 'GREEN: runs automatically',
  yellow: 'YELLOW: waits for a human yes',
  red: 'RED: blocked',
};

const Garage3D = lazy(() => import('./Garage3D'));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/* The 3D car loads only on wide screens with motion allowed and WebGL.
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

/* The light Garage: an abstract prototype on stands, bodywork lifted,
   each numbered part standing for a stage of GAGOS. Pure SVG, no 3D. */
function CarDrawing({ selected, onSelect, lifted, flag }) {
  const lightOn = (c) => (flag === c ? FLAG_COLOURS[c] : '#2a2e36');
  return (
    <svg className="rc-car" viewBox="0 0 1000 460" role="img" aria-labelledby="rc-car-title">
      <title id="rc-car-title">
        An abstract racing prototype on stands with its bodywork lifted off. Numbered parts stand for the stages of GAGOS.
      </title>

      {/* floor, shadow and stands */}
      <line x1="40" y1="402" x2="960" y2="402" className="ln" />
      <ellipse cx="505" cy="404" rx="420" ry="10" fill="rgba(0,0,0,0.55)" />
      <path d="M300,402 L344,402 L334,330 L310,330 Z" className="fill-1" />
      <path d="M660,402 L704,402 L694,330 L670,330 Z" className="fill-1" />

      {/* wheels with brake discs */}
      <g>
        <circle cx="232" cy="352" r="48" className="tyre" />
        <circle cx="232" cy="352" r="30" fill="#17191e" />
        <circle cx="232" cy="352" r="21" className="disc" />
        <circle cx="778" cy="350" r="52" className="tyre" />
        <circle cx="778" cy="350" r="32" fill="#17191e" />
        <circle cx="778" cy="350" r="22" className="disc" />
      </g>

      {/* chassis floor and nose */}
      <path d="M96,326 L150,302 L150,326 Z" className="fill-1" />
      <rect x="146" y="302" width="726" height="24" rx="6" className="fill-1" />

      {/* sensors on the nose */}
      <g>
        <circle cx="150" cy="296" r="4" fill="#9aa0aa" />
        <circle cx="172" cy="292" r="4" fill="#9aa0aa" />
        <circle cx="194" cy="296" r="4" fill="#9aa0aa" />
        <path d="M150,296 Q172,284 194,296" className="ln" />
      </g>

      {/* cockpit tub, seat, steering wheel and dash */}
      <path d="M300,302 L332,252 L522,252 L544,302 Z" className="fill-2" />
      <path d="M440,298 L452,262 L490,262 L482,298 Z" className="fill-1" />
      <line x1="432" y1="276" x2="460" y2="250" className="ln-strong" />
      <circle cx="462" cy="246" r="13" className="ln-strong" />
      <rect x="386" y="232" width="48" height="16" rx="3" fill="#0e0f12" stroke="#5b616c" />
      <circle cx="398" cy="240" r="4" className="dash-light" fill={lightOn('green')} />
      <circle cx="410" cy="240" r="4" className="dash-light" fill={lightOn('yellow')} />
      <circle cx="422" cy="240" r="4" className="dash-light" fill={lightOn('red')} />

      {/* data logger */}
      <rect x="352" y="282" width="40" height="22" rx="3" className="fill-1" />
      <circle cx="384" cy="289" r="2.5" fill="#2fd27a" />

      {/* engine maps (ECU) */}
      <rect x="528" y="272" width="42" height="26" rx="3" className="fill-1" />
      <path d="M534,280 h30 M534,286 h22 M534,292 h26" className="ln" />

      {/* sealed engine bay with the GAGOS core inside */}
      <rect x="590" y="222" width="160" height="78" rx="8" className="fill-2" />
      <circle cx="670" cy="261" r="28" fill="none" stroke="rgba(185,148,255,0.45)" strokeWidth="2" />
      <circle cx="670" cy="261" r="17" fill="none" stroke="rgba(185,148,255,0.7)" strokeWidth="2" />
      <circle cx="670" cy="261" r="6" fill="#b994ff" />

      {/* air intake with its filter */}
      <path d="M598,222 L612,176 L648,176 L656,222 Z" className="fill-2" />
      <path d="M614,186 h32 M612,196 h38 M610,206 h42" className="ln" />

      {/* bodywork, lifted off */}
      <g className="shell" style={{ transform: lifted ? 'translateY(-132px)' : 'translateY(0)' }}>
        <path
          d="M90,318 Q150,290 270,276 L340,246 Q420,206 520,208 L600,196 Q700,190 820,206 Q880,216 904,262 L908,296 L840,296 Q830,256 778,254 Q726,256 716,296 L290,296 Q282,262 232,262 Q182,262 176,296 L96,300 Z"
          fill={lifted ? 'rgba(185,148,255,0.05)' : '#1a1d23'}
          stroke="#9aa0aa"
          strokeWidth="2"
        />
        <path d="M410,228 Q452,204 520,208 L540,228 Z" fill="rgba(255,255,255,0.07)" stroke="#6c727e" />
        <path d="M852,204 L936,194 L936,208 L858,216 Z" className="fill-2" />
        <line x1="900" y1="212" x2="900" y2="236" className="ln-strong" />
        <path d="M560,200 L700,176 L760,196" className="ln" />
      </g>
      {lifted && (
        <g strokeDasharray="4 6">
          <line x1="270" y1="144" x2="270" y2="274" className="ln" />
          <line x1="820" y1="74" x2="820" y2="206" className="ln" />
        </g>
      )}

      {/* numbered hotspots */}
      {PARTS.map((p) => (
        <g
          key={p.id}
          className={`hot${selected === p.id ? ' on' : ''}`}
          transform={`translate(${p.x} ${p.y})`}
          onClick={() => onSelect(p.id)}
          aria-hidden="true"
        >
          <circle className="pulse" r="16" />
          <circle className="ring" r="15" />
          <text>{p.n}</text>
        </g>
      ))}
    </svg>
  );
}

function FlagDemo({ flag, setFlag }) {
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
      setFlag(a.flag);
      return;
    }
    setShown(0);
    a.steps.forEach((_, i) => {
      timers.current.push(
        setTimeout(() => {
          setShown(i + 1);
          if (i === a.steps.length - 1) setFlag(a.flag);
        }, 450 * (i + 1)),
      );
    });
  };

  const done = action && shown === action.steps.length;

  return (
    <div className="rc-demo">
      <div>
        <h3 style={{ margin: '0 0 6px', fontSize: 20 }}>Try race control</h3>
        <p className="rc-lead" style={{ fontSize: 15, marginBottom: 14 }}>
          Ask GAGOS to do something and watch which flag it gets.
        </p>
        <div className="rc-actions">
          {ACTIONS.map((a) => (
            <button
              key={a.id}
              type="button"
              className="rc-action"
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

      <div className="rc-console" aria-live="polite">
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
                      className="rc-btn rc-btn--sm rc-btn--primary"
                      onClick={() => {
                        setDecision('approved');
                        setFlag('green');
                      }}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="rc-btn rc-btn--sm"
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

export default function Garage() {
  const [selected, setSelected] = useState(PARTS[0].id);
  const [lifted, setLifted] = useState(true);
  const [flag, setFlag] = useState(null);
  const part = PARTS.find((p) => p.id === selected);
  const threeD = useThreeD();

  return (
    <section id="garage" className="rc-section rc-garage" aria-labelledby="rc-garage-h">
      <div className="rc-wrap">
        <p className="rc-eyebrow">The garage · Main project</p>
        <h2 id="rc-garage-h" className="rc-h2">GAGOS, with the covers off</h2>
        <p className="rc-lead">
          GAGOS is an AI agent runtime I've built on my own in Python since June 2026. It's an alpha research
          prototype. The idea is simple: AI models can suggest actions, but they never get to act on their own
          authority. Here it is as a race car, one part for each stage.
        </p>

        <div className="rc-bay" data-flag={flag || undefined}>
          <div className="rc-bay__lamp" aria-hidden="true" />
          <div className="rc-bay__grid">
            <div className="rc-bay__stage">
              {(() => {
                const flat = <CarDrawing selected={selected} onSelect={setSelected} lifted={lifted} flag={flag} />;
                if (!threeD) return flat;
                return (
                  <StageBoundary fallback={flat}>
                    <Suspense fallback={flat}>
                      <Garage3D selected={selected} onSelect={setSelected} lifted={lifted} flag={flag} />
                    </Suspense>
                  </StageBoundary>
                );
              })()}
              <div style={{ display: 'flex', gap: 10, padding: '4px 8px 10px', flexWrap: 'wrap' }}>
                <button type="button" className="rc-btn rc-btn--sm" onClick={() => setLifted((v) => !v)}>
                  {lifted ? 'Put the bodywork back' : 'Lift the bodywork'}
                </button>
                <a className="rc-btn rc-btn--sm" href={GAGOS_REPO} target="_blank" rel="noreferrer">
                  Read the code on GitHub
                </a>
              </div>
            </div>
            <div className="rc-bay__panel">
              <ul className="rc-parts" aria-label="Car parts and the GAGOS stage each one stands for">
                {PARTS.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      className="rc-part"
                      aria-pressed={selected === p.id}
                      onClick={() => setSelected(p.id)}
                    >
                      <span className="rc-part__n" aria-hidden="true">
                        {p.n}
                      </span>
                      <span>
                        <span className="rc-part__t">{p.part}</span>
                        <span className="rc-part__g">{p.gagos}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="rc-detail" aria-live="polite">
                <span className="rc-mono">{part.gagos}</span>
                <h3>{part.part}</h3>
                <p>{part.plain}</p>
              </div>
            </div>
          </div>
        </div>

        <FlagDemo flag={flag} setFlag={setFlag} />
      </div>
    </section>
  );
}
