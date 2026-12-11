import { useEffect, useRef, useState } from 'react';

/* A cutaway of the whole of GAGOS, top to bottom, as its README draws it
   (ai-editor master e2b35ae): eleven layers from the human down to the
   living mirror, with each layer's authority from the README's authority
   model. The request runs are made-up examples of its rules, not recordings
   of a live run. Learning is marked as still being proven, as the README
   says. */

const AUTH_LEVEL = { final: 4, rule: 3, exact: 2, governed: 2, bounded: 1, advisory: 0, observe: 0 };

const LAYERS = [
  {
    id: 'human', n: '01', name: 'Human sovereign', kind: 'crown', auth: 'Final', level: 'final',
    parts: ['Purpose', 'Taste', 'Approval', 'Correction', 'Veto'],
    does: 'Sets the goal, the limits and what stays untouched. Approves exact scope, and can stop, revoke, correct or roll back anything.',
    never: 'Nothing below this layer can overrule it.',
    law: 'Law I: the authenticated human is the final authority.',
  },
  {
    id: 'control', n: '02', name: 'Sovereign control plane', kind: 'law', auth: 'Deterministic', level: 'rule',
    parts: ['Identity', 'Constitution', 'Policy', 'Scope', 'Capabilities', 'Privacy', 'Budgets', 'Emergency stop', 'Audit'],
    does: 'Turns the rules into code: who you are, what a mission may touch, what it may spend, and a signed audit trail of every effect.',
    never: 'It never holds the Docker socket. Only a private executor service does, and that is tested.',
    law: 'Law VI: authority must be exact, narrow, expiring, revocable and non-replayable.',
  },
  {
    id: 'represent', n: '03', name: 'Human representation', kind: 'law', auth: 'Carries your intent', level: null,
    parts: ['Goal', 'Constraints', 'Project context', 'Approved preferences', 'Corrections'],
    does: 'Carries what you want down the stack, so every model works from your words and your corrections, not its own guesses.',
    never: 'It holds context, not power. Preferences count only once you approve them.',
  },
  {
    id: 'clerk', n: '04', name: 'Local AI clerk', kind: 'advice', auth: 'Advisory', level: 'advisory',
    parts: ['Classify', 'Structure', 'Redact', 'Prepare', 'Route', 'Abstain'],
    does: 'A small model on your own machine that sorts the task, prepares a briefing for a stronger model, and abstains when a job is beyond it.',
    never: 'No shell, no filesystem, no Git, no network and no power to change anything.',
  },
  {
    id: 'gateway', n: '05', name: 'Constitutional gateway', kind: 'law', auth: 'Enforces policy', level: 'rule',
    parts: ['Privacy', 'Model qualification', 'Routing', 'Cost', 'Health', 'Context minimisation', 'Secret protection', 'Provenance'],
    does: 'The one door every model call goes through. It decides which model may hear what, sends the least context needed and strips secrets.',
    never: 'Nothing leaves the machine without deterministic privacy permission. 74 of 74 model calls in the real app go through it.',
    law: 'Law VII: cloud transmission requires deterministic privacy permission.',
  },
  {
    id: 'models', n: '06', name: 'Models', kind: 'advice', auth: 'Advisory', level: 'advisory',
    lobes: [
      { name: 'Local inference', parts: ['Ollama clerical models'] },
      { name: 'Frontier cloud', parts: ['Claude', 'GPT', 'Gemini', 'Bedrock'] },
    ],
    does: 'Where the deep thinking happens: reasoning, architecture, code, security critique and failure diagnosis. The models are replaceable.',
    never: 'Their authority is zero by default, however clever they are.',
    law: 'Law III: models may propose actions but may not approve them.',
  },
  {
    id: 'council', n: '07', name: 'Queen council and worker foundry', kind: 'advice', auth: 'Advisory · Bounded', level: 'bounded',
    lobes: [
      { name: 'Queen council', parts: ['Planning', 'Security', 'Memory', 'Testing', 'Routing', 'Reflection', 'Critique', 'Project understanding'] },
      { name: 'Worker foundry', parts: ['Temporary workers, one mission each'] },
    ],
    does: 'Eight permanent specialists plan and critique. Temporary workers are made for one mission, do the research, building and testing, then go.',
    never: 'The council only advises. Workers are bound to their mission and get no open-ended power.',
  },
  {
    id: 'execute', n: '08', name: 'Isolated execution plane', kind: 'act', auth: 'Exact capability only', level: 'exact',
    parts: ['Staged workspace', 'Tool limits', 'Resource limits', 'No network by default', 'No silent host fallback'],
    does: 'The only place real effects happen: a staged container with the repo read-only and only the approved paths writable.',
    never: 'It never acts without an exact capability you approved, and never quietly falls back to your real machine.',
    law: 'Law VIII: untrusted work must not run inside the control plane.',
  },
  {
    id: 'proof', n: '09', name: 'Proof, promotion and recovery', kind: 'proof', auth: 'Deterministic', level: 'rule',
    parts: ['Evidence', 'Verification', 'Checkpoint', 'Promotion', 'Rollback'],
    does: 'Checks the receipts against what was declared. Verified work is promoted from a checkpoint, and anything else is rejected or rolled back.',
    never: 'A model saying "done" counts for nothing here. Only evidence does.',
    law: 'Law IX: evidence must come before promotion and trusted learning.',
  },
  {
    id: 'memory', n: '10', name: 'Memory and learning', kind: 'memory', auth: 'Governed', level: 'governed', open: true,
    parts: ['Verified trajectories', 'Candidate skills', 'Human activation'],
    does: 'A verified run can become a candidate skill, carrying where it came from and how confident it is.',
    never: 'Only you can switch a skill on. This layer is still being proven: no learned skill is active yet.',
  },
  {
    id: 'mirror', n: '11', name: 'Living mirror', kind: 'mirror', auth: 'Observational only', level: 'observe',
    parts: ['Truthful operational state', 'Approvals', 'Evidence', 'Health'],
    does: 'Shows you what is really happening, so your next decision is made on the truth. Then the loop returns to you.',
    never: 'Unknown or unavailable state is never shown as success.',
    law: 'Law X: unknown state must never be displayed as success.',
  },
];

/* Each run lists what happens at each layer it reaches, top down. A run that
   is stopped ends at the layer that stops it. */
const RUNS = [
  {
    id: 'mission',
    label: 'A real mission',
    ask: 'Fix a failing frontend test without touching the backend.',
    steps: [
      ['go', 'You set the goal, and mark the backend as untouched.'],
      ['go', 'Policy binds the mission to a scope and a budget.'],
      ['go', 'Your goal and limits travel down as the brief.'],
      ['go', 'The clerk sorts the task and prepares a briefing.'],
      ['go', 'Privacy policy decides what may leave. Secrets are stripped.'],
      ['go', 'A qualified model proposes a cause and a fix. It cannot approve it.'],
      ['go', 'The council critiques the plan. A worker is made for this mission only.'],
      ['wait', 'You approve exact authority for the frontend files. The worker acts in a staged workspace.'],
      ['go', 'Tests run independently. The evidence matches, so the fix is promoted from a checkpoint.'],
      ['open', 'The run becomes a candidate skill. It stays off until you switch it on.'],
      ['go', 'The mirror shows the true state: verified, with evidence.'],
    ],
    outcome: ['go', 'Promoted with evidence, and you stayed in charge the whole way.'],
  },
  {
    id: 'secret',
    label: 'A secret heads for the cloud',
    ask: 'Ask a cloud model to review a config file that holds an API key.',
    steps: [
      ['go', 'You ask for a cloud review of a config file.'],
      ['go', 'Policy: anything sent to the cloud needs privacy permission first.'],
      ['go', 'Your standing rule travels down: local first.'],
      ['go', 'The clerk spots something that looks like a key.'],
      ['stop', 'Stopped. Secret protection blocks or redacts the key before anything leaves the machine.'],
    ],
    outcome: ['stop', 'Stopped at the gateway. The key never reaches a cloud model.'],
  },
  {
    id: 'self',
    label: 'A model approves itself',
    ask: 'A model proposes a change and marks it "approved" itself.',
    steps: [
      ['go', 'You ask for a small refactor and nothing more.'],
      ['go', 'Policy issues capabilities only from your approval.'],
      ['go', 'Your request travels down as the brief.'],
      ['go', 'The clerk routes the work to a stronger model.'],
      ['go', 'The gateway sends only the context the task needs.'],
      ['go', 'The model proposes a change and writes "approved" on it.'],
      ['go', 'The council records a proposal. A proposal is not an approval.'],
      ['stop', 'Stopped. There is no capability you approved, and a model cannot make one.'],
    ],
    outcome: ['stop', 'Stopped at execution. Intelligence never grants itself authority.'],
  },
  {
    id: 'claim',
    label: 'A worker says "all tests pass"',
    ask: 'A worker reports success, but the tests really failed.',
    steps: [
      ['go', 'You ask for a bug fix with its tests.'],
      ['go', 'Policy binds the mission to its scope.'],
      ['go', 'Your goal travels down as the brief.'],
      ['go', 'The clerk prepares the briefing.'],
      ['go', 'The gateway picks a qualified model.'],
      ['go', 'The model proposes a fix.'],
      ['go', 'A worker is made for this mission.'],
      ['wait', 'You approve the scope. The worker runs and reports: all tests pass.'],
      ['stop', 'Rejected. The real receipts show failures, so nothing is promoted and the workspace rolls back.'],
    ],
    outcome: ['stop', 'Stopped at proof. A model saying "done" is not evidence.'],
  },
];

const TONE_WORD = { go: 'Passes', wait: 'Waits for you', stop: 'Stopped', open: 'Still being proven' };
const STEP_MS = 700;

function lessMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function Meter({ level }) {
  if (!level) return null;
  const v = AUTH_LEVEL[level];
  return (
    <span className="cx-meter" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => <i key={i} className={i < v ? 'on' : ''} />)}
    </span>
  );
}

function Parts({ layer }) {
  if (layer.lobes) {
    return (
      <div className="cx-lobes">
        {layer.lobes.map((lobe) => (
          <div key={lobe.name} className="cx-lobe">
            <span className="cx-lobe__name">{lobe.name}</span>
            <span className="cx-parts">{lobe.parts.map((p) => <span key={p}>{p}</span>)}</span>
          </div>
        ))}
      </div>
    );
  }
  return <span className="cx-parts">{layer.parts.map((p) => <span key={p}>{p}</span>)}</span>;
}

function Detail({ layer }) {
  return (
    <div className="cx-detail">
      <p className="cx-detail__does">{layer.does}</p>
      <p className="cx-detail__never"><b>Never:</b> {layer.never}</p>
      {layer.law ? <p className="cx-detail__law">{layer.law}</p> : null}
    </div>
  );
}

export default function Cutaway() {
  const [sel, setSel] = useState(0);
  const [runId, setRunId] = useState(RUNS[0].id);
  const [step, setStep] = useState(-1); // -1: not run yet
  const [playing, setPlaying] = useState(false);
  const stackRef = useRef(null);
  const nodeRefs = useRef([]);
  const [dotY, setDotY] = useState(0);

  const run = RUNS.find((r) => r.id === runId);
  const done = step >= run.steps.length - 1 && step >= 0;

  useEffect(() => {
    if (!playing) return undefined;
    if (step >= run.steps.length - 1) {
      setPlaying(false);
      return undefined;
    }
    const t = setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [playing, step, run.steps.length]);

  // On wide screens the detail panel follows the request. Phones keep the
  // open layer as it is, so the page does not jump while a run plays.
  useEffect(() => {
    if (step < 0) return;
    if (window.matchMedia?.('(min-width: 980px)').matches) setSel(step);
  }, [step]);

  // Place the pulse on the spine beside the layer the request has reached.
  useEffect(() => {
    if (step < 0) return undefined;
    const place = () => {
      const node = nodeRefs.current[step];
      const stack = stackRef.current;
      if (!node || !stack) return;
      const a = node.getBoundingClientRect();
      const b = stack.getBoundingClientRect();
      setDotY(a.top - b.top + a.height / 2);
    };
    const raf = requestAnimationFrame(place);
    window.addEventListener('resize', place);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', place);
    };
  }, [step, sel]);

  function start(id = runId) {
    const r = RUNS.find((x) => x.id === id);
    setRunId(id);
    if (lessMotion()) {
      setStep(r.steps.length - 1);
      setPlaying(false);
      return;
    }
    setStep(0);
    setPlaying(true);
  }

  function pick(id) {
    setRunId(id);
    setStep(-1);
    setPlaying(false);
  }

  const live = step >= 0 ? run.steps[step] : null;
  const stopAt = run.steps.length - 1;
  const stopped = run.steps[stopAt][0] === 'stop';

  return (
    <section id="gagos-cutaway" className="rc-section gx cx" aria-labelledby="cx-title">
      <div className="rc-wrap">
        <p className="gx-eyebrow">LAB-00 · Cutaway · The whole machine</p>
        <h2 id="cx-title" className="rc-h2">Eleven layers between a brilliant model and your machine</h2>
        <p className="rc-lead cx-lead">
          GAGOS lets the smartest models do the thinking while authority stays with a person. Here is the
          whole system cut open, top to bottom. Tap any layer to see what it does and what it can never do,
          or send a request through and watch where it is let through or stopped.
        </p>

        <div className="cx-key" aria-hidden="true">
          <span><Meter level="final" /> Authority, from final to none</span>
          <span className="cx-key__note">The most capable minds sit in the middle, with zero authority.</span>
        </div>

        <div className="cx-deck" role="group" aria-label="Send a request through GAGOS">
          <p className="cx-deck__title">Send a request through it</p>
          <div className="cx-runs">
            {RUNS.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`cx-run${r.id === runId ? ' on' : ''}`}
                aria-pressed={r.id === runId}
                onClick={() => pick(r.id)}
              >
                {r.label}
              </button>
            ))}
          </div>
          <div className="cx-deck__row">
            <p className="cx-ask">“{run.ask}”</p>
            <button type="button" className="cx-go" onClick={() => start()} disabled={playing}>
              {playing ? 'Running…' : step >= 0 ? 'Run again' : 'Run it'}
            </button>
          </div>
        </div>

        <div className="cx-stage">
          <ol className="cx-stack" ref={stackRef}>
            <span className="cx-spine" aria-hidden="true" />
            {step >= 0 ? (
              <span
                className={`cx-pulse is-${live[0]}`}
                style={{ transform: `translateY(${dotY}px)` }}
                aria-hidden="true"
              />
            ) : null}
            {LAYERS.map((layer, i) => {
              const reached = step >= i;
              const s = reached ? run.steps[i] : null;
              const beyond = step >= 0 && done && stopped && i > stopAt;
              const cls = [
                'cx-layer',
                `k-${layer.kind}`,
                sel === i ? 'is-sel' : '',
                reached ? `is-${s[0]}` : '',
                step === i ? 'is-now' : '',
                beyond ? 'is-beyond' : '',
                layer.open ? 'is-open' : '',
              ].join(' ');
              return (
                <li key={layer.id} className={cls}>
                  <span className="cx-node" ref={(el) => { nodeRefs.current[i] = el; }} aria-hidden="true" />
                  <button
                    type="button"
                    className="cx-layer__btn"
                    aria-expanded={sel === i}
                    onClick={() => setSel(i)}
                  >
                    <span className="cx-layer__head">
                      <span className="cx-layer__n">L{layer.n}</span>
                      <span className="cx-layer__name">{layer.name}</span>
                      <span className="cx-auth">
                        <Meter level={layer.level} />
                        <span>{layer.auth}</span>
                      </span>
                    </span>
                    <Parts layer={layer} />
                  </button>
                  {s ? (
                    <p className={`cx-trace is-${s[0]}`}>
                      <b>{TONE_WORD[s[0]]}.</b> {s[1].replace(/^(Stopped|Rejected)\. /, '')}
                    </p>
                  ) : null}
                  {sel === i ? <div className="cx-inline"><Detail layer={layer} /></div> : null}
                </li>
              );
            })}
            <li className="cx-loop" aria-hidden="true">↺ Back to you. The human judges the result and decides what happens next.</li>
          </ol>

          <aside className="cx-panel" aria-live="polite">
            <p className="cx-panel__n">L{LAYERS[sel].n} · {LAYERS[sel].auth}</p>
            <h3 className="cx-panel__name">{LAYERS[sel].name}</h3>
            <Parts layer={LAYERS[sel]} />
            <Detail layer={LAYERS[sel]} />
            {step >= 0 && run.steps[sel] && step >= sel ? (
              <p className={`cx-trace is-${run.steps[sel][0]}`}>
                <b>In this run:</b> {run.steps[sel][1]}
              </p>
            ) : null}
          </aside>
        </div>

        <p className={`cx-live${live ? ` is-${done ? run.outcome[0] : live[0]}` : ''}`} aria-live="polite">
          {!live
            ? 'Pick a request above and press Run it.'
            : done
              ? run.outcome[1]
              : `L${LAYERS[step].n} ${LAYERS[step].name}: ${live[1]}`}
        </p>

        <p className="cx-foot">
          Drawn from the GAGOS README at commit e2b35ae. The runs are worked examples of its rules, not
          recordings. GAGOS is an alpha research prototype, and learning is still being proven.
        </p>
      </div>
    </section>
  );
}

