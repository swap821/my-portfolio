import { useState } from 'react';
import { PROFILE, PROJECTS } from './data';

const NAV = [
  { id: 'garage', label: 'GAGOS' },
  { id: 'projects', label: 'Projects' },
  { id: 'profile', label: 'Profile' },
  { id: 'radio', label: 'Contact' },
];

export function TopBar({ lap, recruiter, onToggleRecruiter }) {
  return (
    <header className="rc-top">
      <div className="rc-wrap rc-top__in">
        <a className="rc-logo" href="#pitwall" aria-label="Swapnil Kumar, back to top">
          SK<span>.</span>
        </a>
        {!recruiter && (
          <nav className="rc-nav" aria-label="Sections">
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} aria-current={lap?.id === n.id ? 'true' : undefined}>
                {n.label}
              </a>
            ))}
          </nav>
        )}
        <div className="rc-top__right">
          {!recruiter && lap && (
            <span className="rc-lap rc-mono" aria-hidden="true">
              LAP <b>{lap.n}</b>/{lap.total} · {lap.label}
            </span>
          )}
          <button
            type="button"
            className="rc-btn rc-btn--sm"
            aria-pressed={recruiter}
            onClick={onToggleRecruiter}
          >
            {recruiter ? 'Full site' : 'Recruiter view'}
          </button>
          <a className="rc-btn rc-btn--sm rc-btn--primary" href={PROFILE.resume} download={PROFILE.resumeName}>
            Resume
          </a>
        </div>
      </div>
    </header>
  );
}

function firstVisit() {
  try {
    if (localStorage.getItem('rc-lights-seen')) return false;
    localStorage.setItem('rc-lights-seen', '1');
    return true;
  } catch {
    return false;
  }
}

export function PitWall() {
  const [run] = useState(firstVisit);
  const [first, ...rest] = PROFILE.name.split(' ');

  return (
    <section id="pitwall" className="rc-hero" aria-labelledby="rc-name">
      <div className="rc-wrap rc-hero__grid">
        <div>
          <div className={`rc-lights${run ? ' rc-lights--run' : ''}`} aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="rc-light" />
            ))}
          </div>
          <span className="rc-status">
            <span className="rc-dot" aria-hidden="true" />
            {PROFILE.status}
          </span>
          <h1 id="rc-name" className="rc-name">
            <span>{first}</span>
            <span>{rest.join(' ')}</span>
          </h1>
          <p className="rc-role">{PROFILE.role}</p>
          <p className="rc-intro">{PROFILE.intro}</p>
          <div className="rc-ctas">
            <a className="rc-btn rc-btn--primary" href={PROFILE.resume} download={PROFILE.resumeName}>
              Download resume
            </a>
            <a className="rc-btn" href="#garage">
              See how GAGOS works
            </a>
          </div>
          <div className="rc-facts">
            <span>BCA, Manipal University Jaipur</span>
            <span>{PROFILE.location}</span>
            <span>React · Node.js · Python</span>
          </div>
        </div>

        <TimingTower run={run} />
      </div>
    </section>
  );
}

function TimingTower({ run }) {
  const rows = PROJECTS.slice(0, 6);
  return (
    <div className={`rc-tower${run ? ' rc-tower--run' : ''}`}>
      <div className="rc-tower__head">
        <span>Timing tower</span>
        <span>Selected work</span>
      </div>
      <ol className="rc-tower__list" aria-label="Selected projects">
        {rows.map((p, i) => (
          <li key={p.id} className="rc-row" style={run ? { animationDelay: `${1.3 + i * 0.07}s` } : undefined}>
            <a href={p.garage ? '#garage' : `#p-${p.id}`}>
              <span className="rc-pos" aria-hidden="true">P{i + 1}</span>
              <span className="rc-row__name">
                {p.name}
                <span className="rc-row__short">{p.short}</span>
              </span>
              <span className={`rc-tag rc-tag--${p.status}`}>{p.status === 'Live' ? 'Live demo' : p.status}</span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
