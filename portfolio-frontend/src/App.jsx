import { useRef, useEffect, useState } from 'react';
import { useLiveCursors } from './hooks/useLiveCursors';
import { useLenisSmoothScroll } from './hooks/useLenisSmoothScroll';
import { AnimatePresence, motion } from 'framer-motion';
import Background3D from './components/Background3D';
import Navbar from './components/Navbar';
import Preloader from './components/Preloader';
import SectionDivider from './components/SectionDivider';

// Content Components
import Hero from './components/Hero';
import FlagshipGagos from './components/FlagshipGagos';
import Skills from './components/Skills';
import ProjectSlider from './components/ProjectSlider';
import About from './components/About';
import Contact from './components/Contact';
import Footer from './components/Footer';
import StatsCounter from './components/StatsCounter';

// Floating Global Widgets
import Chatbot from './components/Chatbot';
import GlobalReactions from './components/GlobalReactions';

// Scroll Effects
import ScrollMarquee from './components/ScrollMarquee';
import FloatingShapes from './components/FloatingShapes';

/* ─────────────────────────────────────────────────────────────────
   Global CSS — all design tokens live here.
   Edit this single block to retheme the entire site.
───────────────────────────────────────────────────────────────── */
const GLOBAL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

  :root {
    --font-display : 'Syne', sans-serif;
    --font-body    : 'DM Sans', sans-serif;

    /* Ink scale — warmer, more editorial */
    --ink-0 : #ffffff;
    --ink-1 : #e2e4ef;
    --ink-2 : #9499b0;
    --ink-3 : #565a70;

    /* Surface scale — deeper, richer blacks */
    --surf-0 : #030014;
    --surf-1 : #0a0b10;
    --surf-2 : #10121a;
    --surf-3 : #181a24;
    --surf-4 : #1e202c;

    /* Primary accent — refined electric azure */
    --a-100  : #eef2ff;
    --a-300  : #a3c4ff;
    --a-400  : #6b9fff;
    --a-500  : #4d7dff;
    --a-600  : #345dd1;
    --a-glow : rgba(107,159,255,0.22);

    /* Secondary accent — sophisticated violet */
    --b-300  : #d4c6ff;
    --b-400  : #b49aff;
    --b-glow : rgba(180,154,255,0.18);

    /* Tertiary — subtle mint for variety */
    --c-400  : #7dd4c0;
    --c-glow : rgba(125,212,192,0.15);

    /* Border system */
    --brd-subtle : rgba(255,255,255,0.04);
    --brd-soft   : rgba(255,255,255,0.08);
    --brd-accent : rgba(107,159,255,0.30);

    /* Radii — 2026 pill-heavy system */
    --r-xs   : 4px;
    --r-sm   : 6px;
    --r-md   : 10px;
    --r-lg   : 14px;
    --r-xl   : 20px;
    --r-2xl  : 28px;
    --r-full : 9999px;

    /* Easing — more sophisticated curves */
    --ease-spring : cubic-bezier(0.34, 1.56, 0.64, 1);
    --ease-out    : cubic-bezier(0.16, 1, 0.3, 1);
    --ease-smooth : cubic-bezier(0.4, 0, 0.2, 1);
  }

  *, *::before, *::after { box-sizing: border-box; }

  html {
    scroll-behavior: smooth;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
  }

  body {
    margin: 0;
    background: var(--surf-0);
    color: var(--ink-1);
    font-family: var(--font-body);
    font-size: 16px;
    line-height: 1.65;
    overflow-x: hidden;
  }

  /* Scrollbar — ultra refined */
  ::-webkit-scrollbar             { width: 5px; }
  ::-webkit-scrollbar-track       { background: transparent; }
  ::-webkit-scrollbar-thumb       { background: var(--surf-3); border-radius: var(--r-full); border: 1px solid transparent; background-clip: padding-box; }
  ::-webkit-scrollbar-thumb:hover { background: var(--a-500); }

  /* Selection — premium glow */
  ::selection { background: rgba(107,159,255,0.18); color: var(--ink-0); }

  /* Kill default cursor on desktop */
  @media (min-width: 768px) { * { cursor: none !important; } }

  /* ── Cursor ring — more refined glass ── */
  .app-cursor-ring {
    position: fixed;
    pointer-events: none;
    z-index: 10000;
    width: 42px;
    height: 42px;
    border-radius: 50%;
    border: 1.5px solid rgba(107,159,255,0.45);
    background: radial-gradient(circle, rgba(107,159,255,0.08) 0%, transparent 70%);
    backdrop-filter: blur(6px) saturate(1.2);
    -webkit-backdrop-filter: blur(6px) saturate(1.2);
    transform: translate(-50%, -50%);
    transition: left 120ms var(--ease-out), top 120ms var(--ease-out), width 200ms var(--ease-spring), height 200ms var(--ease-spring), background 200ms var(--ease-out);
    will-change: left, top;
    display: none;
    box-shadow: 0 0 20px rgba(107,159,255,0.08), inset 0 0 8px rgba(107,159,255,0.04);
  }
  .app-cursor-ring.grow {
    width: 64px;
    height: 64px;
    background: rgba(107,159,255,0.15);
    border-color: rgba(107,159,255,0.6);
  }
  @media (min-width: 768px) { .app-cursor-ring { display: block; } }

  /* ── Cursor dot — crisper glow ── */
  .app-cursor-dot {
    position: fixed;
    pointer-events: none;
    z-index: 10001;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--ink-0);
    transform: translate(-50%, -50%);
    transition: left 25ms linear, top 25ms linear;
    will-change: left, top;
    box-shadow: 0 0 10px rgba(255,255,255,0.8), 0 0 30px rgba(107,159,255,0.35), 0 0 60px rgba(107,159,255,0.1);
    display: none;
  }
  @media (min-width: 768px) { .app-cursor-dot { display: block; } }

  /* ── Guest cursor pill — premium glass ── */
  .app-guest-cursor {
    position: fixed;
    pointer-events: none;
    z-index: 9999;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px 4px 8px;
    border-radius: var(--r-full);
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.02em;
    color: #fff;
    white-space: nowrap;
    backdrop-filter: blur(10px) saturate(1.3);
    -webkit-backdrop-filter: blur(10px) saturate(1.3);
    border: 1px solid rgba(255,255,255,0.08);
    box-shadow: 0 4px 20px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12);
    transition: left 50ms linear, top 50ms linear, opacity 150ms ease;
  }
  .app-guest-cursor::before {
    content: '';
    display: block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: rgba(255,255,255,0.8);
    flex-shrink: 0;
    box-shadow: 0 0 6px rgba(255,255,255,0.4);
  }

  /* ── Projects section ── */
  .app-projects-section {
    position: relative;
    padding: 140px 0 100px;
    width: 100%;
  }

  /* Ambient glow — more sophisticated, multi-layered */
  .app-projects-glow {
    position: absolute;
    top: 40px;
    left: 50%;
    transform: translateX(-50%);
    width: 800px;
    height: 320px;
    background: radial-gradient(
      ellipse at center,
      rgba(107,159,255,0.10) 0%,
      rgba(180,154,255,0.05) 45%,
      transparent 70%
    );
    pointer-events: none;
    filter: blur(40px);
  }

  /* Eyebrow — refined editorial detail */
  .app-eyebrow {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    margin-bottom: 24px;
  }
  .app-eyebrow-line {
    width: 48px;
    height: 1px;
    background: linear-gradient(90deg, transparent, var(--a-400));
    opacity: 0.6;
  }
  .app-eyebrow-line:last-child {
    background: linear-gradient(90deg, var(--a-400), transparent);
  }
  .app-eyebrow-text {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--a-400);
    opacity: 0.9;
  }

  /* Title — tighter, more editorial */
  .app-projects-title {
    font-family: var(--font-display);
    font-size: clamp(2.6rem, 5.8vw, 4.2rem);
    font-weight: 800;
    line-height: 1.05;
    text-align: center;
    margin: 0 0 24px;
    letter-spacing: -0.04em;
    color: var(--ink-0);
  }
  .app-projects-title em {
    font-style: normal;
    background: linear-gradient(115deg, var(--a-300) 0%, var(--b-400) 55%, var(--c-400) 100%);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 0 24px rgba(107,159,255,0.15));
  }

  /* Subtitle — more breathing room */
  .app-projects-subtitle {
    font-family: var(--font-body);
    font-weight: 300;
    font-size: 1.125rem;
    color: var(--ink-2);
    text-align: center;
    max-width: 520px;
    margin: 0 auto 72px;
    padding: 0 24px;
    line-height: 1.8;
    letter-spacing: 0.01em;
  }

  /* ── Noise grain overlay — higher quality, lower opacity ── */
  .app-noise {
    position: fixed;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    opacity: 0.018;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    background-size: 256px 256px;
  }

  /* ── Vignette — cinematic, softer ── */
  .app-vignette {
    position: fixed;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    background: radial-gradient(ellipse at 50% 38%, transparent 55%, rgba(6,7,10,0.55) 100%);
  }

  /* ── Section gradient transitions ── */
  .section-gradient {
    position: absolute;
    left: 0;
    right: 0;
    height: 200px;
    pointer-events: none;
    z-index: 5;
  }
  .section-gradient-blue {
    background: linear-gradient(to bottom, transparent, rgba(30,60,120,0.04) 50%, transparent);
  }
  .section-gradient-purple {
    background: linear-gradient(to bottom, transparent, rgba(80,50,120,0.04) 50%, transparent);
  }
  .section-gradient-warm {
    background: linear-gradient(to bottom, transparent, rgba(60,40,30,0.03) 50%, transparent);
  }

  /* ── Vertical section scroll indicator ── */
  .section-scroll-indicator {
    position: fixed;
    right: 16px;
    top: 50%;
    transform: translateY(-50%);
    width: 2px;
    height: 80px;
    background: rgba(255,255,255,0.06);
    border-radius: var(--r-full);
    z-index: 50;
    overflow: hidden;
  }
  .section-scroll-fill {
    width: 100%;
    background: linear-gradient(to bottom, var(--a-400), var(--b-400));
    border-radius: var(--r-full);
    will-change: height;
    transition: height 100ms linear;
  }
  @media (max-width: 767px) { .section-scroll-indicator { display: none; } }
`;

/* Inject once */
if (typeof document !== 'undefined' && !document.getElementById('__portfolio-global')) {
  const el = document.createElement('style');
  el.id = '__portfolio-global';
  el.textContent = GLOBAL_STYLES;
  document.head.appendChild(el);
}

/* ─────────────────────────────────────────────────────────────────
   App
───────────────────────────────────────────────────────────────── */
function App() {
  useLenisSmoothScroll();
  const { activeUsers } = useLiveCursors();
  const cursorRingRef = useRef(null);
  const cursorDotRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (cursorRingRef.current && cursorDotRef.current) {
        cursorRingRef.current.style.left = `${e.clientX}px`;
        cursorRingRef.current.style.top = `${e.clientY}px`;
        cursorDotRef.current.style.left = `${e.clientX}px`;
        cursorDotRef.current.style.top = `${e.clientY}px`;

        const isInteractive = e.target.closest('a, button, [data-cursor="grow"]');
        if (isInteractive) {
          cursorRingRef.current.classList.add('grow');
        } else {
          cursorRingRef.current.classList.remove('grow');
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Section scroll progress indicator
  const scrollFillRef = useRef(null);
  useEffect(() => {
    const sections = ['hero', 'skills', 'projects', 'about', 'contact'];
    const handleScroll = () => {
      if (!scrollFillRef.current) return;
      const scrollY = window.scrollY;
      const viewportH = window.innerHeight;

      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const top = rect.top + scrollY;
        const height = el.offsetHeight;
        if (scrollY >= top - viewportH * 0.3) {
          const progress = Math.min(1, Math.max(0, (scrollY - top + viewportH * 0.3) / height));
          scrollFillRef.current.style.height = `${progress * 100}%`;
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100vh',
        background: 'transparent',
        color: 'var(--ink-1)',
        overflowX: 'hidden',
      }}
    >

      {/* Preloader */}
      <Preloader onComplete={() => setIsLoaded(true)} />

      {/* ── Atmosphere: grain + vignette ── */}
      <div className="app-noise"    aria-hidden="true" />
      <div className="app-vignette" aria-hidden="true" />

      {/* LAYER 0: 3D Background & Scroll Effects */}
      <Background3D />
      <ScrollMarquee text="CREATIVE DEVELOPER • FRONTEND ENGINEER • " />
      <FloatingShapes />

      {/* LAYER 1: Navigation */}
      <AnimatePresence>
        {isLoaded && (
          <motion.div
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <Navbar />
          </motion.div>
        )}
      </AnimatePresence>

      {/* LAYER 2.1: Local cursor */}
      <div className="app-cursor-ring" ref={cursorRingRef} />
      <div className="app-cursor-dot" ref={cursorDotRef} />

      {/* LAYER 2.2: Networked guest cursors */}
      {Object.entries(activeUsers).map(([id, user]) => (
        <div
          key={id}
          className="app-guest-cursor"
          style={{
            left:            `${user.x * 100}vw`,
            top:             `${user.y * 100}vh`,
            backgroundColor: user.color || 'var(--a-500)',
            boxShadow:       `0 4px 24px ${user.color ? user.color + '40' : 'rgba(77,125,255,0.30)'}, inset 0 1px 0 rgba(255,255,255,0.12)`,
          }}
        >
          Guest {id.slice(0, 4)}
        </div>
      ))}

      {/* LAYER 3: Content */}
      <main
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          minHeight: '100vh',
          background: 'transparent',
        }}
      >
        <div id="hero"><Hero /></div>

        <SectionDivider variant="dots" />

        <div id="skills" className="relative">
          <Skills />
          <div className="section-gradient section-gradient-blue" style={{ bottom: '-100px' }} aria-hidden="true" />
        </div>

        <SectionDivider variant="line" />

        {/* Flagship GAGOS Showcase */}
        <FlagshipGagos />

        <SectionDivider variant="dots" />

        {/* Stats */}
        <StatsCounter />

        <SectionDivider variant="line" />

        {/* Projects */}
        <div id="projects" className="app-projects-section relative">

          <div className="app-projects-glow" aria-hidden="true" />

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="app-eyebrow"
          >
            <motion.span 
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="app-eyebrow-line origin-right" 
            />
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="app-eyebrow-text"
            >
              Selected work
            </motion.span>
            <motion.span 
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="app-eyebrow-line origin-left" 
            />
          </motion.div>

          <h2 className="app-projects-title">
            {'Featured '.split('').map((char, i) => (
              <motion.span
                key={`f-${i}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.4 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                style={{ display: 'inline-block' }}
              >
                {char === ' ' ? '\u00A0' : char}
              </motion.span>
            ))}
            <em>
              {'Projects'.split('').map((char, i) => (
                <motion.span
                  key={`p-${i}`}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.7 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  style={{ display: 'inline-block' }}
                >
                  {char}
                </motion.span>
              ))}
            </em>
          </h2>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="app-projects-subtitle"
          >
            Swipe through some of my favorite recent builds, featuring modern
            web architectures and real-time integrations.
          </motion.p>

          <ProjectSlider />
        </div>

        <SectionDivider variant="dots" />

        <div id="about" className="relative">
          <div className="section-gradient section-gradient-purple" style={{ top: '-100px' }} aria-hidden="true" />
          <About />
        </div>

        <SectionDivider variant="line" />

        <div id="contact" className="relative">
          <div className="section-gradient section-gradient-warm" style={{ top: '-100px' }} aria-hidden="true" />
          <Contact />
        </div>
      </main>

      {/* LAYER 4: Footer */}
      <Footer />

      {/* LAYER 5: Floating widgets */}
      <Chatbot />
      <GlobalReactions />

      {/* LAYER 6: Section scroll progress */}
      <div className="section-scroll-indicator" aria-hidden="true">
        <div className="section-scroll-fill" ref={scrollFillRef} />
      </div>

    </div>
  );
}

export default App;