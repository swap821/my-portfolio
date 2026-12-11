import { PROFILE, PROJECTS, SKILLS } from './data';

/* One plain page with everything a recruiter needs. Prints cleanly. */
export default function RecruiterView() {
  const gagos = PROJECTS.find((p) => p.id === 'gagos');
  const others = PROJECTS.filter((p) => p.id !== 'gagos');
  return (
    <main id="main" className="rc-wrap rv">
      <h1>{PROFILE.name}</h1>
      <p style={{ fontSize: 20, color: 'var(--ink)', margin: '10px 0 0' }}>{PROFILE.role}</p>
      <div className="rv__meta">
        <strong>{PROFILE.status}</strong>
        <span>{PROFILE.location}</span>
        <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
        <a href={PROFILE.linkedin}>LinkedIn</a>
        <a href={PROFILE.github}>GitHub</a>
      </div>
      <div className="rv__noprint" style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
        <a className="rc-btn rc-btn--primary" href={PROFILE.resume} download={PROFILE.resumeName}>
          Download resume
        </a>
        <button type="button" className="rc-btn" onClick={() => window.print()}>
          Print this page
        </button>
      </div>

      <h2>Education</h2>
      <p>{PROFILE.education}</p>

      <h2>Main project</h2>
      <p>
        <strong>GAGOS</strong>, governed AI agent runtime, alpha research prototype, solo project since June 2026.{' '}
        {gagos.built}
      </p>
      <ul>
        {gagos.proof.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <p>
        Code: <a href={gagos.code}>{gagos.code.replace('https://', '')}</a>
      </p>

      <h2>Other projects</h2>
      <ul>
        {others.map((p) => (
          <li key={p.id}>
            <strong>{p.name}</strong>: {p.built} {p.demo && <a href={p.demo}>Live demo</a>}
            {p.demo && ' · '}
            <a href={p.code}>Code</a>
          </li>
        ))}
      </ul>

      <h2>Skills</h2>
      <ul>
        {SKILLS.map((g) => (
          <li key={g.group}>
            <strong>{g.group}:</strong> {g.items.join(', ')}
          </li>
        ))}
      </ul>
    </main>
  );
}
