import { lazy, Suspense, useEffect, useState } from 'react';
import { PitWall, TopBar } from './PitWall';
import Garage from './Garage';
import { Foot, Profile, Projects, Radio, Telemetry } from './Sections';
import RecruiterView from './RecruiterView';

const TeamRadio = lazy(() => import('./TeamRadio'));

const LAPS = [
  { id: 'pitwall', label: 'Pit wall' },
  { id: 'garage', label: 'Garage' },
  { id: 'telemetry', label: 'Telemetry' },
  { id: 'projects', label: 'Projects' },
  { id: 'profile', label: 'Profile' },
  { id: 'radio', label: 'Radio' },
];

function readView() {
  try {
    return new URLSearchParams(window.location.search).get('view') === 'recruiter';
  } catch {
    return false;
  }
}

function useLap(enabled) {
  const [lap, setLap] = useState({ ...LAPS[0], n: 1, total: LAPS.length });
  useEffect(() => {
    if (!enabled || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const i = LAPS.findIndex((l) => l.id === e.target.id);
            if (i >= 0) setLap({ ...LAPS[i], n: i + 1, total: LAPS.length });
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    LAPS.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [enabled]);
  return lap;
}

/* Load the scripted helper only once the page is idle, so it never slows the first screen. */
function useIdle() {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    const go = () => setIdle(true);
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(go, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(go, 2500);
    return () => clearTimeout(t);
  }, []);
  return idle;
}

export default function RaceApp() {
  const [recruiter, setRecruiter] = useState(readView);
  const lap = useLap(!recruiter);
  const idle = useIdle();

  const toggle = () => {
    const next = !recruiter;
    setRecruiter(next);
    try {
      const url = new URL(window.location.href);
      if (next) url.searchParams.set('view', 'recruiter');
      else url.searchParams.delete('view');
      window.history.replaceState(null, '', url);
    } catch {
      /* ignore */
    }
    window.scrollTo(0, 0);
  };

  return (
    <>
      <a className="rc-skip" href="#main">
        Skip to content
      </a>
      <TopBar lap={lap} recruiter={recruiter} onToggleRecruiter={toggle} />
      {recruiter ? (
        <RecruiterView />
      ) : (
        <main id="main">
          <PitWall />
          <Garage />
          <Telemetry />
          <Projects />
          <Profile />
          <Radio />
        </main>
      )}
      <Foot />
      {idle && !recruiter && (
        <Suspense fallback={null}>
          <TeamRadio />
        </Suspense>
      )}
    </>
  );
}
