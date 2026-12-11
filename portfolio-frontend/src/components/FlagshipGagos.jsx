import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import AuthenticSuperbrain from './gagos-organism/AuthenticSuperbrain';

// ─── The Four Design Rules (from the README) ────────────
const CONSTITUTIONAL_SEPARATIONS = [
  {
    num: 'I',
    title: 'Intelligence ≠ Authority',
    subtitle: 'Models propose. They do not authorize.',
    desc: 'Frontier models supply advanced reasoning and code generation. They possess zero execution authority by default. Deterministic policies govern every boundary.',
    color: '#a78bfa',
  },
  {
    num: 'II',
    title: 'Proposal ≠ Execution',
    subtitle: 'Persuasive text is only a candidate.',
    desc: 'Generated code or text is merely a proposal. Real side-effects require a governed mission, exact scope lock, valid capabilities, and explicit operator consent.',
    color: '#60a5fa',
  },
  {
    num: 'III',
    title: 'Narration ≠ Evidence',
    subtitle: 'Model self-reports are unverified claims.',
    desc: 'A model claiming a fix succeeded is not truth. Strict execution receipts, pytest coverage, file digests, and runtime evidence determine whether work is promoted.',
    color: '#34d399',
  },
  {
    num: 'IV',
    title: 'Memory ≠ Truth',
    subtitle: 'Trusted memory must retain provenance.',
    desc: 'Unverified model output remains isolated. Trusted skills and factual memory are earned through rigorous evidence, proven endurance, and explicit human activation.',
    color: '#f59e0b',
  },
];

// ─── Real architecture nodes from aios/ codebase ─────────────────────────
const ARCH_NODES = [
  { id: 'input',      label: 'Human Request', sub: 'Natural language purpose & scope', color: '#94a3b8' },
  { id: 'clerk',      label: 'Local Clerk (Ollama)',        sub: 'Classify · Redact secrets · Prepare', color: '#a78bfa' },
  { id: 'council',    label: 'Review Council (9 checks)',    sub: 'Parallel deliberation & voting',   color: '#60a5fa' },
  { id: 'gateway',    label: 'Security Gateway',           sub: 'GREEN / YELLOW / RED triage',      color: '#34d399' },
  { id: 'cerebellum', label: 'Cerebellum Replay',         sub: '0 LLM calls for verified skills', color: '#f59e0b' },
  { id: 'executor',   label: 'Docker Executor',            sub: 'Isolated workspace · Scope-locked', color: '#f87171' },
  { id: 'verifier',   label: 'pytest Verification',        sub: 'Evidence receipts · ≥80% pass rate',color: '#4ade80' },
  { id: 'memory',     label: 'Memory with Provenance',     sub: 'Skills promoted only on evidence',     color: '#c084fc' },
];

// ─── Real module cards from the actual codebase ───────────────────────────
const MODULE_CARDS = [
  {
    num: '01', color: '#a78bfa',
    title: 'Local AI Clerk',
    file: 'cognition/router.py',
    desc: 'Routes requests through a local Ollama clerk model first. A strict privacy filter strips secrets and PII before cloud transmission. Falls back to Gemini/Claude only when extra intelligence is qualified.',
  },
  {
    num: '02', color: '#60a5fa',
    title: 'Review Council',
    file: 'council_orchestrator.py · 49KB',
    desc: '9 specialist reviewers check each plan in parallel: Security, Memory, Planner, Reflection, Testing, Routing, Critique, Project Understanding, Alignment. Reviewers can block work, but they cannot run anything themselves.',
  },
  {
    num: '03', color: '#34d399',
    title: 'Security Gateway',
    file: 'security/gateway.py',
    desc: 'Every action is classified GREEN (auto-execute), YELLOW (human approval required), or RED (hard constitutional block). YELLOW pauses until a human approves it.',
  },
  {
    num: '04', color: '#f59e0b',
    title: 'Cerebellum Engine',
    file: 'cognition/cerebellum.py · 25KB',
    desc: 'After an expert workflow is verified 3+ times at ≥80% success rate, it compiles to a local playbook. Executes directly without an LLM call. Automation is earned, not assumed.',
  },
  {
    num: '05', color: '#f87171',
    title: 'Docker Executor',
    file: 'cognition/executor.py · 31KB',
    desc: 'All file mutations take place inside a staged, isolated Docker container. Scope-lock enforces directory boundaries. Every diff is hashed for full provenance and instant rollback.',
  },
  {
    num: '06', color: '#4ade80',
    title: 'Memory & CRAG',
    file: 'memory/ · 26 modules',
    desc: 'Facts DB with contradiction detection. Skills registry with curriculum mining. Episodic trajectory logs. Semantic FAISS embeddings. A skill demotes after consecutive verification failures.',
  },
];

// ─── Scroll-Linked Execution Trace Component ──────────────────────────────
function ScrollArchFlow({ activeIndex }) {
  return (
    <div className="flex flex-col w-full relative" style={{ gap: 4 }}>
      {ARCH_NODES.map((node, i) => {
        const isActive = activeIndex === i;
        const isPast   = i < activeIndex;
        return (
          <div key={node.id} className="flex items-start gap-3 group relative">
            {/* Spine Node */}
            <div className="flex flex-col items-center flex-shrink-0 w-6 pt-0.5">
              <motion.div
                animate={{
                  scale: isActive ? 1.3 : 1,
                  boxShadow: isActive ? `0 0 18px ${node.color}ff` : '0 0 0px transparent',
                  backgroundColor: isActive ? node.color : isPast ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.02)',
                  borderColor: isActive ? node.color : isPast ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.06)',
                }}
                transition={{ duration: 0.3 }}
                className="w-4 h-4 rounded-full border flex-shrink-0 flex items-center justify-center relative z-10"
              >
                {isPast && !isActive && (
                  <div className="w-1.5 h-1.5 rounded-full bg-white/50" />
                )}
                {isActive && (
                  <motion.div
                    animate={{ scale: [1, 1.8, 1], opacity: [0.8, 0, 0.8] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="absolute inset-0 rounded-full"
                    style={{ background: node.color }}
                  />
                )}
              </motion.div>
              {i < ARCH_NODES.length - 1 && (
                <div className="w-[1px] h-8 my-0.5 relative overflow-hidden bg-white/5">
                  {(isActive || isPast) && (
                    <motion.div
                      className="absolute inset-0"
                      initial={{ y: '-100%' }}
                      animate={{ y: '100%' }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                      style={{ background: `linear-gradient(to bottom, transparent, ${node.color}, transparent)` }}
                    />
                  )}
                </div>
              )}
            </div>

            {/* Label Block */}
            <motion.div
              className="flex-1 pb-1 transition-all duration-300"
              animate={{ opacity: isActive ? 1 : isPast ? 0.65 : 0.25 }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="text-[12px] font-mono tracking-tight font-medium"
                  style={{ color: isActive ? '#ffffff' : isPast ? '#94a3b8' : '#475569' }}
                >
                  {node.label}
                </span>
                {isActive && (
                  <motion.span
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-[8px] font-mono px-1.5 py-0.2 rounded border font-bold uppercase tracking-widest"
                    style={{ background: `${node.color}15`, color: node.color, borderColor: `${node.color}40` }}
                  >
                    SCROLL TRACE
                  </motion.span>
                )}
              </div>
              <div className="text-[9.5px] font-mono text-slate-400 mt-0.5">{node.sub}</div>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Module Card Component ────────────────────────────────────────────────
function ModuleCard({ card, index, isActive, onToggle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ delay: index * 0.05, duration: 0.5 }}
      onClick={onToggle}
      className="relative cursor-pointer rounded-xl p-5 border transition-all duration-300 group overflow-hidden"
      style={{
        background: isActive
          ? `radial-gradient(circle at top left, ${card.color}15, rgba(8, 14, 28, 0.9))`
          : 'rgba(6, 11, 22, 0.65)',
        borderColor: isActive ? `${card.color}60` : 'rgba(255, 255, 255, 0.06)',
        boxShadow: isActive ? `0 0 35px ${card.color}20, inset 0 0 18px ${card.color}10` : 'none',
        backdropFilter: 'blur(20px)',
      }}
    >
      <div
        className="absolute top-0 left-0 right-0 h-[1px] transition-opacity duration-300"
        style={{
          background: `linear-gradient(90deg, transparent, ${card.color}, transparent)`,
          opacity: isActive ? 1 : 0.2,
        }}
      />

      <div className="flex items-start justify-between mb-3">
        <span
          className="text-xs font-mono font-bold px-2 py-0.5 rounded border transition-colors duration-300"
          style={{
            background: isActive ? `${card.color}25` : 'rgba(255, 255, 255, 0.03)',
            color: isActive ? card.color : '#64748b',
            borderColor: isActive ? `${card.color}50` : 'rgba(255, 255, 255, 0.06)',
          }}
        >
          {card.num}
        </span>
        <span className="text-[9.5px] font-mono text-slate-400 bg-slate-950/90 px-2 py-0.5 rounded border border-slate-800">
          {card.file}
        </span>
      </div>

      <h4
        className="text-sm font-bold tracking-tight mb-2 transition-colors duration-300"
        style={{ color: isActive ? '#ffffff' : '#cbd5e1' }}
      >
        {card.title}
      </h4>

      <AnimatePresence initial={false}>
        <motion.p
          key={isActive ? 'expanded' : 'collapsed'}
          initial={false}
          animate={{ height: 'auto', opacity: 1 }}
          className="text-[11px] font-mono leading-relaxed overflow-hidden"
          style={{ color: isActive ? '#cbd5e1' : '#64748b' }}
        >
          {isActive ? card.desc : `${card.desc.slice(0, 75)}...`}
        </motion.p>
      </AnimatePresence>

      <div className="mt-4 flex items-center justify-between text-[9.5px] font-mono text-slate-500">
        <span>{isActive ? '[ COLLAPSE ]' : '[ EXPAND MODULE ]'}</span>
        <span className="transition-transform duration-300 group-hover:translate-x-1" style={{ color: card.color }}>
          →
        </span>
      </div>
    </motion.div>
  );
}

// ─── Main 10/10 Scrollytelling Section Component ─────────────────────────
export default function FlagshipGagos() {
  const sectionRef = useRef(null);
  const [activeCard, setActiveCard] = useState(null);
  const [traceIndex, setTraceIndex] = useState(0);
  const [isInSection, setIsInSection] = useState(false);

  // Track scroll position within the section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  // Calculate brain background opacity based on scroll progression
  const brainOpacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.35, 0.65, 0.65, 0.2]);

  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (latest) => {
      // Map scroll progress (0.5 to 1.0) to trace nodes (0 to 7)
      if (latest > 0.45) {
        const index = Math.min(7, Math.floor(((latest - 0.45) / 0.5) * 8));
        setTraceIndex(index);
      } else {
        setTraceIndex(0);
      }
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  // Intersection observer to activate/deactivate background brain canvas
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInSection(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="flagship" ref={sectionRef} className="relative z-20 bg-slate-950 text-slate-100">
      {/* ── 3D Brain Background (Freed from container) ───────────────── */}
      {isInSection && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <AuthenticSuperbrain isFixed={true} opacity={0.5} />
          {/* Vignette Dark Mask overlay to preserve text legibility */}
          <div className="absolute inset-0 bg-radial-vignette pointer-events-none bg-slate-950/60 backdrop-blur-[2px]" />
        </div>
      )}

      {/* ── Ambient Background Lighting ───────────────────────────────── */}
      <div className="absolute top-1/4 left-10 w-[600px] h-[600px] bg-purple-900/10 blur-[180px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-[600px] h-[600px] bg-blue-900/10 blur-[180px] rounded-full pointer-events-none" />

      {/* ── SEQUENCE 1: Fullscreen Cinematic Manifesto Hero ───────────── */}
      <div className="min-h-screen flex flex-col justify-center px-4 sm:px-8 max-w-[1400px] mx-auto relative z-10 pt-20">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="max-w-4xl"
        >
          <div className="flex items-center gap-3 mb-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-700/80 text-slate-300 text-[10px] font-mono uppercase tracking-widest shadow-xl">
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
              Governed agentic runtime
            </span>
            <span className="text-slate-500 text-[11px] font-mono">
              Alpha research prototype · solo project since June 2026
            </span>
          </div>

          <h2 className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tighter text-white leading-none mb-8">
            GAGOS
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-blue-400 to-emerald-400 ml-4 font-light">
              runtime
            </span>
          </h2>

          <div className="relative pl-8 border-l-2 border-purple-500/50 mb-8 bg-slate-950/40 p-6 rounded-r-2xl backdrop-blur-xl border-y border-r border-white/5">
            <span className="absolute -top-6 -left-3 text-7xl text-purple-500/15 font-serif pointer-events-none">“</span>
            <p className="text-lg sm:text-xl md:text-2xl text-slate-200 font-light italic leading-relaxed">
              AI models keep getting smarter, but the checks on what they are allowed to do have not kept up. GAGOS is my attempt at that missing layer: the model suggests, and the system decides what actually runs.
            </p>
          </div>

          <p className="text-sm sm:text-base text-slate-400 font-mono leading-relaxed max-w-3xl mb-10">
            In plain words: GAGOS sends work to AI models (Claude, Gemini, OpenAI-compatible APIs or a local Ollama model), but nothing they propose runs until a policy gate allows it. Risky steps wait for a human yes, run in a sandbox that can roll back, and are written to a signed, tamper-evident audit log.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10 max-w-3xl">
            {[
              { k: '~130K', v: 'lines of Python' },
              { k: '~180K', v: 'lines of tests' },
              { k: '3 OS', v: 'CI on Linux, Windows, macOS' },
              { k: '85%', v: 'coverage gate in CI' },
            ].map((f) => (
              <div key={f.v} className="rounded-xl border border-white/10 bg-slate-950/60 backdrop-blur-xl px-4 py-3">
                <div className="text-xl sm:text-2xl font-bold text-white">{f.k}</div>
                <div className="text-[11px] font-mono text-slate-400 leading-snug">{f.v}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://github.com/swap821/ai-editor"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 px-8 py-4 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 hover:border-purple-500/60 text-white text-xs font-mono uppercase tracking-widest rounded-xl transition-all duration-300 shadow-2xl group backdrop-blur-xl"
            >
              <svg className="w-5 h-5 text-purple-400 group-hover:rotate-12 transition-transform duration-300" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
              View Repository on GitHub
            </a>

            <div className="flex items-center gap-2 text-slate-500 font-mono text-xs pl-4">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Scroll down to explore architecture</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── SEQUENCE 2: The Four Constitutional Pillars (Full Viewport) ── */}
      <div className="min-h-screen flex flex-col justify-center px-4 sm:px-8 max-w-[1400px] mx-auto relative z-10 py-24">
        <div className="flex items-center gap-4 mb-12">
          <h3 className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-purple-400">
            [ 01 ] Four Design Rules
          </h3>
          <div className="h-[1px] flex-1 bg-gradient-to-r from-purple-500/30 via-slate-800 to-transparent" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {CONSTITUTIONAL_SEPARATIONS.map((sep, idx) => (
            <motion.div
              key={sep.num}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.7 }}
              className="relative rounded-2xl p-7 overflow-hidden border border-white/10 bg-slate-950/70 backdrop-blur-2xl group hover:border-purple-500/50 transition-all duration-500 shadow-2xl flex flex-col justify-between"
              style={{ minHeight: 320 }}
            >
              {/* Massive Embedded Background Numeral */}
              <span className="absolute -bottom-6 -right-3 text-8xl font-black text-slate-900/80 select-none group-hover:text-slate-800/60 transition-colors duration-500 font-mono">
                {sep.num}
              </span>

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <span
                    className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded border"
                    style={{ color: sep.color, borderColor: `${sep.color}40`, background: `${sep.color}15` }}
                  >
                    PILLAR {sep.num}
                  </span>
                  <div className="w-2 h-2 rounded-full shadow-lg" style={{ background: sep.color }} />
                </div>

                <h4 className="text-lg font-bold text-white mb-2 group-hover:text-purple-200 transition-colors">
                  {sep.title}
                </h4>

                <p className="text-[11px] font-mono text-slate-400 mb-4">
                  {sep.subtitle}
                </p>
              </div>

              <p className="text-xs font-mono text-slate-400 leading-relaxed relative z-10">
                {sep.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── SEQUENCE 3: Governed Execution Trace & Architecture Modules ─ */}
      <div className="min-h-screen flex flex-col justify-center px-4 sm:px-8 max-w-[1400px] mx-auto relative z-10 py-24">
        <div className="flex items-center gap-4 mb-12">
          <h3 className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-blue-400">
            [ 02 ] Governed Execution Trace & Core Modules
          </h3>
          <div className="h-[1px] flex-1 bg-gradient-to-r from-blue-500/30 via-slate-800 to-transparent" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
          {/* Scroll Trace Sidebar */}
          <div className="lg:col-span-4 rounded-2xl p-7 bg-slate-950/85 border border-slate-800 backdrop-blur-2xl flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
                <span className="text-[11px] font-mono font-bold text-slate-300 uppercase tracking-widest">
                  Execution Pipeline
                </span>
                <span className="flex items-center gap-1.5 text-[9.5px] font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded border border-emerald-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  SCROLL-LINKED
                </span>
              </div>
              <ScrollArchFlow activeIndex={traceIndex} />
            </div>

            <div className="mt-8 pt-4 border-t border-slate-800 text-[10px] font-mono text-slate-500 flex justify-between">
              <span>Deterministic Enforcement</span>
              <span className="text-slate-400">Zero Self-Approval</span>
            </div>
          </div>

          {/* Module Cards Grid */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {MODULE_CARDS.map((card, i) => (
              <ModuleCard
                key={card.num}
                card={card}
                index={i}
                isActive={activeCard === i}
                onToggle={() => setActiveCard(activeCard === i ? null : i)}
              />
            ))}
          </div>
        </div>

        {/* Footer Tech Topology */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-8 border-t border-slate-800/80 text-slate-400 font-mono text-[11px]">
          <div className="flex items-center gap-3">
            <span className="uppercase tracking-widest text-slate-300 font-bold">Tech Topology:</span>
            <span>Python 3.11</span> · <span>FastAPI</span> · <span>Ollama</span> · <span>Docker Sandbox</span> · <span>Three.js</span> · <span>SQLite</span>
          </div>
          <div>
            Governed Agentic Guided Operating System · alpha, solo project
          </div>
        </div>
      </div>
    </section>
  );
}
