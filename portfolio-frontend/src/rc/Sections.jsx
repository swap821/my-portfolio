import { useEffect, useRef, useState } from 'react';
import { DEPARTMENTS, PROFILE, SEASON, SKILLS, TELEMETRY } from './data';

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
        <p className="rc-eyebrow">Lab data · GAGOS</p>
        <h2 id="rc-tel-h" className="rc-h2">The numbers behind the lab</h2>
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

/* ── Engineering office (skills as departments) ─────────── */
export function Office() {
  const byGroup = Object.fromEntries(SKILLS.map((g) => [g.group, g.items]));
  return (
    <section id="office" className="rc-section" aria-labelledby="hq-office-h">
      <div className="rc-wrap">
        <p className="rc-eyebrow">Engineering office · Skills</p>
        <h2 id="hq-office-h" className="rc-h2">One person, every department</h2>
        <p className="rc-lead">A race team splits the work into departments. On my team I run all of them.</p>
        <div className="hq-depts">
          {DEPARTMENTS.map((d) => (
            <div key={d.dept} className="hq-dept">
              <p className="hq-dept__name rc-mono">{d.dept}</p>
              <h3>{d.group}</h3>
              <p className="hq-dept__what">{d.what}</p>
              <ul className="rc-chips">
                {(byGroup[d.group] || []).map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Season calendar and team principal ───────────────────── */
export function Season() {
  return (
    <section id="season" className="rc-section" aria-labelledby="hq-season-h">
      <div className="rc-wrap">
        <p className="rc-eyebrow">Season calendar · About me</p>
        <h2 id="hq-season-h" className="rc-h2">My season so far</h2>
        <ol className="hq-season">
          {SEASON.map((r) => (
            <li key={r.round} className={r.next ? 'is-next' : undefined}>
              <span className="hq-season__round rc-mono">
                {r.round} · {r.when}
              </span>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </li>
          ))}
        </ol>

        <div className="rc-two">
          <div className="rc-prose">
            <h3 className="hq-sub">The team principal</h3>
            <p>
              I'm a second-year BCA student at Manipal University Jaipur, studying online from Jamshedpur. I learned
              full-stack development by shipping real apps in React, Node.js and MongoDB.
            </p>
            <p>
              Since June 2026 I've been building GAGOS on my own. It taught me testing, CI and security in a way
              tutorials never did, because every risky action has to be checked, logged and possible to roll back.
            </p>
          </div>
          <div className="rc-prose">
            <h3 className="hq-sub">Why a race team</h3>
            <p>
              I follow single-seater and endurance racing, from prototypes to GT3. What I love is the engineering: a
              team builds a car, tests it, reads the data and makes it better every stint.
            </p>
            <p>
              That's how I build software too. One day I'd love to write it for a real race team, where data you can
              trust matters as much as it does in GAGOS.
            </p>
            <p style={{ color: 'var(--ink)' }}>
              <strong>{PROFILE.status}.</strong> {PROFILE.education}.
            </p>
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
    <section id="contact" className="rc-section" aria-labelledby="rc-radio-h">
      <div className="rc-wrap">
        <p className="rc-eyebrow">Join the team · Contact</p>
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
        <span>SK Prototypes · Built with React and Vite.</span>
      </div>
    </footer>
  );
}
