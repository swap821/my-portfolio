import { useEffect, useRef, useState } from 'react';
import { PROFILE, PROJECTS, SKILLS, TELEMETRY } from './data';

/* ── Telemetry ─────────────────────────────────────────────── */
function Gauge({ g, on }) {
  const R = 50;
  const ARC = Math.PI * R * 1.5; // a 270° dial
  const frac = Math.min(g.value / g.max, 1);
  const shown = g.value >= 1000 ? `${(g.value / 1000).toFixed(0)}K` : g.value;
  return (
    <div className="rc-gauge">
      <svg viewBox="0 0 120 108" aria-hidden="true">
        <g transform="rotate(135 60 60)">
          <circle className="track" cx="60" cy="60" r={R} strokeDasharray={`${ARC} 999`} />
          <circle
            className="val"
            cx="60"
            cy="60"
            r={R}
            strokeDasharray={`${ARC} 999`}
            strokeDashoffset={on ? ARC * (1 - frac) : ARC}
          />
        </g>
        <text className="num" x="60" y="70">
          {shown}
          {g.suffix}
        </text>
      </svg>
      <p>
        <span className="sr-only">
          {g.value.toLocaleString('en-IN')}
          {g.suffix}{' '}
        </span>
        {g.label}
      </p>
    </div>
  );
}

export function Telemetry() {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <section id="telemetry" className="rc-section" aria-labelledby="rc-tel-h" ref={ref}>
      <div className="rc-wrap">
        <p className="rc-eyebrow">Telemetry</p>
        <h2 id="rc-tel-h" className="rc-h2">The numbers behind it</h2>
        <p className="rc-lead">Measured from the GAGOS repository and my GitHub profile in 2026.</p>
        <div className="rc-gauges">
          {TELEMETRY.map((g) => (
            <Gauge key={g.label} g={g} on={on} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Projects ──────────────────────────────────────────────── */
function Links({ p }) {
  return (
    <>
      {p.demo && (
        <a className="rc-btn rc-btn--sm rc-btn--primary" href={p.demo} target="_blank" rel="noreferrer">
          Open live demo
        </a>
      )}
      <a className="rc-btn rc-btn--sm" href={p.code} target="_blank" rel="noreferrer">
        Read the code
      </a>
    </>
  );
}

export function Projects() {
  const heroes = PROJECTS.filter((p) => p.hero && !p.flagship);
  const others = PROJECTS.filter((p) => !p.hero);
  return (
    <section id="projects" className="rc-section" aria-labelledby="rc-proj-h">
      <div className="rc-wrap">
        <p className="rc-eyebrow">Setup sheets · Other projects</p>
        <h2 id="rc-proj-h" className="rc-h2">More things I've built</h2>
        <p className="rc-lead">
          Apps from learning full-stack and machine learning. Each one links to its code, and to a live demo where one
          is running.
        </p>

        <div className="rc-sheets">
          {heroes.map((p) => (
            <article key={p.id} id={`p-${p.id}`} className="rc-sheet">
              <div className="rc-sheet__top">
                <h3>{p.name}</h3>
                <span className={`rc-tag rc-tag--${p.status}`}>{p.status === 'Live' ? 'Live demo' : p.status}</span>
              </div>
              <dl>
                {p.problem && (
                  <div>
                    <dt>Problem</dt>
                    <dd>{p.problem}</dd>
                  </div>
                )}
                <div>
                  <dt>What I built</dt>
                  <dd>{p.built}</dd>
                </div>
              </dl>
              <ul className="rc-chips" aria-label="Built with">
                {p.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <div className="rc-sheet__links">
                <Links p={p} />
              </div>
            </article>
          ))}
        </div>

        <div className="rc-list">
          {others.map((p) => (
            <div key={p.id} id={`p-${p.id}`} className="rc-list__row">
              <h3>{p.name}</h3>
              <p>{p.built}</p>
              <div className="rc-list__links">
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
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Driver profile ───────────────────────────────────────── */
export function Profile() {
  return (
    <section id="profile" className="rc-section" aria-labelledby="rc-prof-h">
      <div className="rc-wrap">
        <p className="rc-eyebrow">Driver profile</p>
        <h2 id="rc-prof-h" className="rc-h2">About me</h2>
        <div className="rc-two">
          <div className="rc-prose">
            <p>
              I'm a second-year BCA student at Manipal University Jaipur, studying online from Jamshedpur. I learned
              full-stack development by shipping real apps in React, Node.js and MongoDB.
            </p>
            <p>
              Since June 2026 I've been building GAGOS on my own. It taught me testing, CI and security in a way
              tutorials never did, because every risky action has to be checked, logged and possible to roll back.
            </p>
            <p>
              Away from the keyboard I follow F1, MotoGP and WRC. One day I'd love to build software for a race team,
              where data you can trust matters as much as it does in GAGOS.
            </p>
            <p style={{ color: 'var(--ink)' }}>
              <strong>{PROFILE.status}.</strong> {PROFILE.education}.
            </p>
          </div>
          <div className="rc-skillset">
            {SKILLS.map((g) => (
              <div key={g.group}>
                <h3>{g.group}</h3>
                <ul className="rc-chips">
                  {g.items.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Radio (contact) ───────────────────────────────────────── */
export function Radio() {
  const [status, setStatus] = useState('idle');
  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    const fd = new FormData(e.target);
    fd.append('access_key', import.meta.env.VITE_WEB3FORMS_KEY || 'e7a2c37e-2d32-421c-aa9e-5974afb1b4bd');
    try {
      const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) {
        setStatus('sent');
        e.target.reset();
      } else setStatus('error');
    } catch {
      setStatus('error');
    }
  };

  return (
    <section id="radio" className="rc-section" aria-labelledby="rc-radio-h">
      <div className="rc-wrap">
        <p className="rc-eyebrow">Radio</p>
        <h2 id="rc-radio-h" className="rc-h2">Get in touch</h2>
        <p className="rc-lead">Email is the fastest way to reach me, or send a message here.</p>
        <div className="rc-two">
          <ul className="rc-contacts">
            <li>
              <a href={`mailto:${PROFILE.email}`}>
                <span>{PROFILE.email}</span>
                <small>Email</small>
              </a>
            </li>
            <li>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                <span>Swapnil Kumar</span>
                <small>LinkedIn</small>
              </a>
            </li>
            <li>
              <a href={PROFILE.github} target="_blank" rel="noreferrer">
                <span>swap821</span>
                <small>GitHub</small>
              </a>
            </li>
            <li>
              <a href={PROFILE.phoneHref}>
                <span>{PROFILE.phone}</span>
                <small>Phone</small>
              </a>
            </li>
          </ul>
          <form className="rc-form" onSubmit={onSubmit}>
            <input type="hidden" name="subject" value="New message from the portfolio" />
            <label>
              Your name
              <input name="name" required autoComplete="name" />
            </label>
            <label>
              Your email
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label>
              Message
              <textarea name="message" required />
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <button className="rc-btn rc-btn--primary" type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Send message'}
              </button>
              <span role="status" style={{ fontSize: 14, color: 'var(--ink-2)' }}>
                {status === 'sent' && 'Thanks, your message is on its way.'}
                {status === 'error' && "That didn't send. Email works too."}
              </span>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export function Foot() {
  return (
    <footer className="rc-foot">
      <div className="rc-wrap rc-foot__in">
        <span>© 2026 Swapnil Kumar</span>
        <span>Built with React and Vite.</span>
      </div>
    </footer>
  );
}
