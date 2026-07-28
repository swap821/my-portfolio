import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AuthenticSuperbrain from './gagos-organism/AuthenticSuperbrain';

// ─── The Four Constitutional Separations (From README Thesis) ────────────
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
  { id: 'input',      label: 'Human Sovereign Directive', sub: 'Natural language purpose & scope', color: '#94a3b8' },
  { id: 'clerk',      label: 'Local Clerk (Ollama)',        sub: 'Classify · Redact secrets · Prepare', color: '#a78bfa' },
  { id: 'council',    label: 'Queen Council (9 Organs)',    sub: 'Parallel deliberation & voting',   color: '#60a5fa' },
  { id: 'gateway',    label: 'Security Gateway',           sub: 'GREEN / YELLOW / RED triage',      color: '#34d399' },
  { id: 'cerebellum', label: 'Cerebellum Replay',         sub: '0 LLM calls for verified skills', color: '#f59e0b' },
  { id: 'executor',   label: 'Docker Executor',            sub: 'Isolated workspace · Scope-locked', color: '#f87171' },
  { id: 'verifier',   label: 'pytest Verification',        sub: 'Evidence receipts · ≥80% pass rate',color: '#4ade80' },
  { id: 'memory',     label: 'Memory & Living Mirror',     sub: 'Provenential skill promotion',     color: '#c084fc' },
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
    title: 'Queen Council',
    file: 'council_orchestrator.py · 49KB',
    desc: '9 permanent specialist organs deliberate in parallel: Security, Memory, Planner, Reflection, Testing, Routing, Critique, Project Understanding, Alignment. Queens constrain work; they hold zero execution authority.',
  },
  {
    num: '03', color: '#34d399',
    title: 'Security Gateway',
    file: 'security/gateway.py',
    desc: 'Every action is classified GREEN (auto-execute), YELLOW (human approval required), or RED (hard constitutional block). YELLOW halts execution until the human sovereign approves.',
  },
  {
    num: '04', color: '#f59e0b',
    title: 'Cerebellum Engine',
    file: 'cognition/cerebellum.py · 25KB',
    desc: 'After an expert workflow is verified 3+ times at ≥80% success rate, it compiles to a local playbook. Executes directly without an LLM call. Sovereignty is earned, not assumed.',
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

// ─── Animated request lifecycle ───────────────────────────────────────────
function ArchFlow() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setActive(p => (p + 1) % ARCH_NODES.length), 1600);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col w-full relative" style={{ gap: 4 }}>
      {ARCH_NODES.map((node, i) => {
        const isActive = active === i;
        const isPast   = i < active;
        return (
          <div key={node.id} className="flex items-start gap-3 group relative">
            {/* Spine Node */}
            <div className="flex flex-col items-center flex-shrink-0 w-6 pt-0.5">
              <motion.div
                animate={{
                  scale: isActive ? 1.25 : 1,
                  boxShadow: isActive ? `0 0 16px ${node.color}ff` : '0 0 0px transparent',
                  backgroundColor: isActive ? node.color : isPast ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.02)',
                  borderColor: isActive ? node.color : isPast ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.06)',
                }}
                transition={{ duration: 0.3 }}
                className="w-4 h-4 rounded-full border flex-shrink-0 flex items-center justify-center relative z-10"
              >
                {isPast && !isActive && (
                  <div className="w-1.5 h-1.5 rounded-full bg-white/40" />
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
                <div className="w-[1px] h-7 my-0.5 relative overflow-hidden bg-white/5">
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
              animate={{ opacity: isActive ? 1 : isPast ? 0.6 : 0.25 }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="text-[11px] font-mono tracking-tight font-medium"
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
                    LIVE TRACE
                  </motion.span>
                )}
              </div>
              <div className="text-[9px] font-mono text-slate-500 mt-0.5">{node.sub}</div>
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
          ? `radial-gradient(circle at top left, ${card.color}10, rgba(10, 15, 30, 0.85))`
          : 'rgba(6, 11, 22, 0.6)',
        borderColor: isActive ? `${card.color}50` : 'rgba(255, 255, 255, 0.05)',
        boxShadow: isActive ? `0 0 30px ${card.color}15, inset 0 0 15px ${card.color}08` : 'none',
        backdropFilter: 'blur(16px)',
      }}
    >
      {/* Top accent wire */}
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
            background: isActive ? `${card.color}20` : 'rgba(255, 255, 255, 0.03)',
            color: isActive ? card.color : '#64748b',
            borderColor: isActive ? `${card.color}40` : 'rgba(255, 255, 255, 0.06)',
          }}
        >
          {card.num}
        </span>
        <span className="text-[9px] font-mono text-slate-500 bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800/80">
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
          style={{ color: isActive ? '#94a3b8' : '#64748b' }}
        >
          {isActive ? card.desc : `${card.desc.slice(0, 75)}...`}
        </motion.p>
      </AnimatePresence>

      <div className="mt-4 flex items-center justify-between text-[9px] font-mono text-slate-600">
        <span>{isActive ? '[ COLLAPSE ]' : '[ EXPAND MODULE ]'}</span>
        <span className="transition-transform duration-300 group-hover:translate-x-1" style={{ color: card.color }}>
          →
        </span>
      </div>
    </motion.div>
  );
}

// ─── Main Section ─────────────────────────────────────────────────────────
export default function FlagshipGagos() {
  const [activeCard, setActiveCard] = useState(null);

  return (
    <section
      id="flagship"
      className="relative py-32 px-4 max-w-[1400px] mx-auto z-20 overflow-hidden"
    >
      {/* Stealth Ambient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[450px] bg-purple-900/10 blur-[160px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/3 right-10 w-[500px] h-[350px] bg-blue-950/20 blur-[140px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="relative z-10"
      >
        {/* ── 1. Manifesto Hero ────────────────────────────── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16 border-b border-white/5 pb-12">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700/50 text-slate-300 text-[10px] font-mono uppercase tracking-widest">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping" />
                Sovereign Intelligence OS
              </span>
              <span className="text-slate-500 text-[11px] font-mono">
                Alpha Prototype · v1.0 Architecture
              </span>
            </div>

            <h2 className="text-4xl md:text-6xl lg:text-7xl font-black text-white tracking-tighter leading-none mb-6">
              GAGOS
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-blue-400 to-emerald-400 ml-4 font-light">
                ENGINE
              </span>
            </h2>

            <div className="relative pl-6 border-l-2 border-purple-500/40 mb-6">
              <span className="absolute -top-4 -left-2 text-6xl text-purple-500/10 font-serif pointer-events-none">“</span>
              <p className="text-base md:text-lg text-slate-300 font-light italic leading-relaxed">
                Frontier AI intelligence is improving exponentially. The safety and authority infrastructure around it is not. GAGOS solves how humans safely use intelligence greater than their own without surrendering authority.
              </p>
            </div>

            <p className="text-xs md:text-sm text-slate-400 font-mono leading-relaxed max-w-2xl">
              A local-first cognitive operating system. A compact Ollama clerk manages context and privacy, cloud models provide replaceable intelligence, and deterministic policies enforce absolute human sovereignty over execution and memory.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start lg:items-end gap-4">
            <a
              href="https://github.com/swap821/ai-editor"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 px-6 py-3.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/60 hover:border-purple-500/50 text-white text-xs font-mono uppercase tracking-widest rounded-xl transition-all duration-300 shadow-xl group"
            >
              <svg className="w-4 h-4 text-purple-400 group-hover:rotate-12 transition-transform duration-300" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
              View GitHub Repo
            </a>
          </div>
        </div>

        {/* ── 2. The Four Pillars (Monumental Glass Cards) ── */}
        <div className="mb-20">
          <div className="flex items-center gap-4 mb-8">
            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.25em] text-slate-400">
              Constitutional Pillars
            </h3>
            <div className="h-[1px] flex-1 bg-gradient-to-r from-slate-800 to-transparent" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {CONSTITUTIONAL_SEPARATIONS.map((sep, idx) => (
              <motion.div
                key={sep.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08, duration: 0.6 }}
                className="relative rounded-2xl p-6 overflow-hidden border border-white/5 bg-slate-950/40 backdrop-blur-2xl group hover:border-slate-700/60 transition-all duration-500"
              >
                {/* Massive Roman Numeral Background */}
                <span className="absolute -bottom-4 -right-2 text-7xl font-black text-slate-900/60 select-none group-hover:text-slate-800/40 transition-colors duration-500">
                  {sep.num}
                </span>

                <div className="relative z-10 flex flex-col h-full justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span
                        className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border"
                        style={{ color: sep.color, borderColor: `${sep.color}30`, background: `${sep.color}10` }}
                      >
                        PILLAR {sep.num}
                      </span>
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: sep.color }} />
                    </div>

                    <h4 className="text-base font-bold text-white mb-1 group-hover:text-purple-200 transition-colors">
                      {sep.title}
                    </h4>

                    <p className="text-[10px] font-mono text-slate-400 mb-3">
                      {sep.subtitle}
                    </p>

                    <p className="text-[11px] font-mono text-slate-500 leading-relaxed">
                      {sep.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── 3. High-Tech Containment Unit (3D Organism + Trace) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-20">

          {/* LEFT: Request Trace */}
          <div className="lg:col-span-4 rounded-2xl p-6 bg-slate-950/80 border border-slate-800/80 backdrop-blur-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800/60">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                  Governed Execution Trace
                </span>
                <span className="flex items-center gap-1.5 text-[9px] font-mono text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/40">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  REAL-TIME
                </span>
              </div>
              <ArchFlow />
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/40 text-[9px] font-mono text-slate-500 flex justify-between">
              <span>Deterministic Enforcement</span>
              <span className="text-slate-400">Zero Self-Approval</span>
            </div>
          </div>

          {/* RIGHT: Living Mirror 3D Brain */}
          <div className="lg:col-span-8 relative rounded-2xl overflow-hidden bg-black/60 border border-purple-500/20 shadow-2xl min-h-[480px]">
            {/* Containment Unit Header */}
            <div className="absolute top-4 left-4 z-10 flex items-center gap-3">
              <span className="text-[9px] font-mono uppercase tracking-widest px-3 py-1 rounded-md bg-slate-950/80 border border-purple-500/30 text-purple-300 backdrop-blur-md">
                Living Mirror · State Representation
              </span>
            </div>

            <div className="absolute top-4 right-4 z-10 flex gap-2">
              <span className="text-[9px] font-mono px-2.5 py-1 rounded-md bg-slate-950/80 border border-slate-800 text-slate-400 backdrop-blur-md">
                GLSL Voronoi Cortex
              </span>
              <span className="text-[9px] font-mono px-2.5 py-1 rounded-md bg-slate-950/80 border border-slate-800 text-slate-400 backdrop-blur-md">
                PostFX Bloom
              </span>
            </div>

            <AuthenticSuperbrain />

            {/* Region Overlay Footer */}
            <div className="absolute bottom-4 left-4 right-4 z-10 grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-xl bg-slate-950/90 border border-slate-800/80 backdrop-blur-xl text-[9px] font-mono text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#19d4f0]" />
                <span>Parietal · Attention</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#ff3b28]" />
                <span>Frontal · Planning</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#9b3bff]" />
                <span>Occipital · Memory</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#36f07a]" />
                <span>Temporal · Tools</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── 4. Implemented Module Grid ───────────────────── */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-8">
            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.25em] text-slate-400">
              Proven Architecture Modules
            </h3>
            <div className="h-[1px] flex-1 bg-gradient-to-r from-slate-800 to-transparent" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

        {/* ── 5. Footer Tech Strip ─────────────────────────── */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-8 border-t border-slate-800/60 text-slate-500 font-mono text-[10px]">
          <div className="flex items-center gap-3">
            <span className="uppercase tracking-widest text-slate-400">Tech Topology:</span>
            <span>Python 3.11</span> · <span>FastAPI</span> · <span>Ollama</span> · <span>Docker</span> · <span>Three.js</span> · <span>SQLite</span>
          </div>
          <div>
            Governance Baseline · Single-Operator Scale
          </div>
        </div>
      </motion.div>
    </section>
  );
}
