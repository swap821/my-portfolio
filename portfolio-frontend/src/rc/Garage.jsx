import { useEffect, useRef } from 'react';
import Car from './Cars';
import { PROJECTS } from './data';

/* Roller doors lift when a bay scrolls into view. */
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const bays = root.querySelectorAll('.hq-bay');
    if (!('IntersectionObserver' in window)) {
      bays.forEach((b) => b.classList.add('is-open'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-open');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.35 },
    );
    bays.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);
  return ref;
}

function Links({ p }) {
  return (
    <div className="hq-bay__links">
      {p.demo && (
        <a className="rc-btn rc-btn--sm rc-btn--primary" href={p.demo} target="_blank" rel="noreferrer">
          Open live demo
        </a>
      )}
      <a className="rc-btn rc-btn--sm" href={p.code} target="_blank" rel="noreferrer">
        Read the code
      </a>
    </div>
  );
}

function Bay({ p }) {
  return (
    <article id={`p-${p.id}`} className="hq-bay" style={{ '--c': p.color }} aria-labelledby={`h-${p.id}`}>
      <header className="hq-bay__head">
        <span className="hq-plate rc-mono">{p.chassis}</span>
        <span className="hq-class rc-mono">{p.classLabel}</span>
        <span className={`rc-tag rc-tag--${p.status}`}>{p.status === 'Live' ? 'Live demo' : p.status}</span>
      </header>
      <div className="hq-bay__floor">
        <div className="hq-shutter" aria-hidden="true" />
        <Car kind={p.kind} color={p.color} number={p.chassis.replace('SK-', '')} />
      </div>
      <div className="hq-bay__body">
        <h3 id={`h-${p.id}`}>{p.name}</h3>
        <p className="hq-bay__short">{p.short}</p>
        {p.why && <p className="hq-bay__why">{p.why}</p>}
        <dl className="hq-spec">
          {p.problem && (
            <div>
              <dt>Brief</dt>
              <dd>{p.problem}</dd>
            </div>
          )}
          <div>
            <dt>Build</dt>
            <dd>{p.built}</dd>
          </div>
          <div>
            <dt>Parts</dt>
            <dd>
              <ul className="rc-chips" aria-label="Built with">
                {p.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
        <Links p={p} />
      </div>
    </article>
  );
}

function TestCar({ p }) {
  return (
    <article id={`p-${p.id}`} className="hq-test" aria-labelledby={`h-${p.id}`}>
      <Car kind="test" color={p.color} number={p.chassis} />
      <div>
        <p className="hq-plate rc-mono">{p.chassis}</p>
        <h3 id={`h-${p.id}`}>{p.name}</h3>
        <p>{p.built}</p>
        <p className="hq-test__stack rc-mono">{p.stack.join(' · ')}</p>
        <div className="hq-test__links">
          {p.demo && (
            <a className="rc-link" href={p.demo} target="_blank" rel="noreferrer">
              Live demo
            </a>
          )}
          <a className="rc-link" href={p.code} target="_blank" rel="noreferrer">
            Code
          </a>
        </div>
      </div>
    </article>
  );
}

export default function Garage() {
  const ref = useReveal();
  const race = PROJECTS.filter((p) => !p.flagship && p.kind !== 'test');
  const tests = PROJECTS.filter((p) => p.kind === 'test');

  return (
    <section id="garage" className="rc-section hq-garage" aria-labelledby="hq-garage-h" ref={ref}>
      <div className="rc-wrap">
        <p className="rc-eyebrow">The garage · Our prototypes</p>
        <h2 id="hq-garage-h" className="rc-h2">Every project is a car of its own kind</h2>
        <p className="rc-lead">
          Each car has a class that fits what the project does. Open the spec sheet to see the brief, the build and
          the parts, then take it out on the live demo.
        </p>

        <div className="hq-bays">
          {race.map((p) => (
            <Bay key={p.id} p={p} />
          ))}
          <a className="hq-bay hq-bay--lab" href="#gagos" style={{ '--c': '#7bf5fb' }}>
            <span className="hq-bay__head">
              <span className="hq-plate rc-mono">LAB-00</span>
              <span className="hq-class rc-mono">Sealed lab</span>
            </span>
            <span className="hq-lab-door" aria-hidden="true">
              <span className="hq-lab-door__glow" />
            </span>
            <span className="hq-bay__body">
              <span className="hq-lab-title">GAGOS isn't a car.</span>
              <span className="hq-bay__short">
                My main project lives in the team's research lab, in its own living-being look.
              </span>
              <span className="rc-btn rc-btn--sm hq-lab-btn">Step into the lab</span>
            </span>
          </a>
        </div>

        <div className="hq-bench">
          <p className="rc-eyebrow">Test track · Development cars</p>
          <div className="hq-tests">
            {tests.map((p) => (
              <TestCar key={p.id} p={p} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
