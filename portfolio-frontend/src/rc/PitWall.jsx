import { useState } from 'react';
import { PROFILE, PROJECTS, TEAM } from './data';

const NAV = [
  { id: 'garage', label: 'Garage' },
  { id: 'gagos', label: 'Lab' },
  { id: 'office', label: 'Office' },
  { id: 'season', label: 'Season' },
  { id: 'contact', label: 'Contact' },
];

export function TopBar({ lap, recruiter, onToggleRecruiter }) {
  return (
    <header className="rc-top">
      <div className="rc-wrap rc-top__in">
        <a className="rc-logo hq-logo" href="#lobby" aria-label={`${TEAM.name}, back to top`}>
          SK<span>.</span>
          <small>Prototypes</small>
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
              BAY <b>{lap.n}</b>/{lap.total} · {lap.label}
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
    if (localStorage.getItem('hq-door-seen')) return false;
    localStorage.setItem('hq-door-seen', '1');
    return true;
  } catch {
    return false;
  }
}

export function Lobby() {
  const [run] = useState(firstVisit);
  const [first, ...rest] = PROFILE.name.split(' ');

  return (
    <section id="lobby" className={`hq-lobby${run ? ' hq-lobby--run' : ''}`} aria-labelledby="rc-name">
      <div className="hq-door" aria-hidden="true">
        <span>{TEAM.name}</span>
      </div>
      <div className="hq-lobby__lights" aria-hidden="true" />
      <div className="rc-wrap rc-hero__grid">
        <div>
          <p className="hq-team">
            <span className="hq-team__mark" aria-hidden="true" />
            {TEAM.name} · {TEAM.tag}
          </p>
          <span className="rc-status">
            <span className="rc-dot" aria-hidden="true" />
            {PROFILE.status}
          </span>
          <h1 id="rc-name" className="rc-name">
            <span>{first}</span>
            <span>{rest.join(' ')}</span>
          </h1>
          <p className="rc-role">{PROFILE.role}</p>
          <p className="rc-intro">
            Welcome to my team. Every project here is a prototype I designed and built myself, each one a different
            class of car. {PROFILE.intro}
          </p>
          <div className="rc-ctas">
            <a className="rc-btn rc-btn--primary" href={PROFILE.resume} download={PROFILE.resumeName}>
              Download resume
            </a>
            <a className="rc-btn" href="#garage">
              Walk the garage
            </a>
          </div>
          <div className="rc-facts">
            <span>BCA, Manipal University Jaipur</span>
            <span>{PROFILE.location}</span>
            <span>React · Node.js · Python</span>
          </div>
        </div>

        <EntryList run={run} />
      </div>
      <div className="hq-livery" aria-hidden="true" />
    </section>
  );
}

function EntryList({ run }) {
  const rows = PROJECTS.slice(0, 6);
  return (
    <div className={`rc-tower hq-entry${run ? ' rc-tower--run' : ''}`}>
      <div className="rc-tower__head">
        <span>Entry list</span>
        <span>Season 2026</span>
      </div>
      <ol className="rc-tower__list" aria-label="The team's cars">
        {rows.map((p, i) => (
          <li key={p.id} className="rc-row" style={run ? { animationDelay: `${1.1 + i * 0.07}s` } : undefined}>
            <a href={p.flagship ? '#gagos' : `#p-${p.id}`}>
              <span className="hq-chassis rc-mono" style={{ '--c': p.color }}>
                {p.chassis}
              </span>
              <span className="rc-row__name">
                {p.name}
                <span className="rc-row__short">
                  {p.classLabel} · {p.short}
                </span>
              </span>
              <span className={`rc-tag rc-tag--${p.status}`}>{p.status === 'Live' ? 'Live demo' : p.status}</span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
