import { useRef, useEffect, useState } from 'react';
import { useLiveCursors } from './hooks/useLiveCursors';
import { useLenisSmoothScroll } from './hooks/useLenisSmoothScroll';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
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
   App Component
───────────────────────────────────────────────────────────────── */
function App() {
  useLenisSmoothScroll();
  const { activeUsers } = useLiveCursors();
  const cursorRingRef = useRef(null);
  const cursorDotRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showBackground3D, setShowBackground3D] = useState(true);

  // Framer motion scroll progress - zero layout thrashing on main thread
  const { scrollYProgress } = useScroll();
  const scrollFillHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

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

  // Monitor scroll progression to conditionally unmount Background3D and prevent WebGL context collision
  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (latest) => {
      // Unmount Background3D when Flagship Gagos 3D canvas is active (around 20% to 65% scroll height)
      if (latest > 0.18 && latest < 0.65) {
        setShowBackground3D(false);
      } else {
        setShowBackground3D(true);
      }
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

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

      {/* LAYER 0: 3D Background & Scroll Effects (Unmounted during Flagship section to preserve WebGL Context) */}
      {showBackground3D && <Background3D />}
      <ScrollMarquee text="FULL-STACK DEVELOPER • BUILDING GAGOS • REACT • NODE.JS • PYTHON • " />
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
            <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
            {'Featured'.split('').map((char, i) => (
              <motion.span
                key={`f-${i}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.4 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                style={{ display: 'inline-block' }}
              >
                {char}
              </motion.span>
            ))}
            </span>{' '}
            <em style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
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
            Apps I built while learning full-stack and machine learning. Each
            card links to the code, and to a live demo where one is running.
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

      {/* LAYER 6: Section scroll progress indicator */}
      <div className="section-scroll-indicator" aria-hidden="true">
        <motion.div className="section-scroll-fill" style={{ height: scrollFillHeight }} />
      </div>
    </div>
  );
}

export default App;