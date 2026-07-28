import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AuthenticSuperbrain from './gagos-organism/AuthenticSuperbrain';

// ─── Real architecture nodes from aios/ codebase ─────────────────────────
const ARCH_NODES = [
  { id: 'input',      label: 'User Directive',    sub: 'Natural language task',            color: '#94a3b8' },
  { id: 'clerk',      label: 'Local Clerk',        sub: 'Ollama · Privacy Filter · Router', color: '#a78bfa' },
  { id: 'council',    label: 'Queen Council',      sub: '9 Specialist Queens in parallel',  color: '#60a5fa' },
  { id: 'gateway',    label: 'Security Gateway',   sub: 'GREEN / YELLOW / RED triage',      color: '#34d399' },
  { id: 'cerebellum', label: 'Cerebellum',         sub: 'Playbook replay · 0 LLM calls',    color: '#f59e0b' },
  { id: 'executor',   label: 'Docker Executor',    sub: 'Isolated sandbox · Scope-locked',  color: '#f87171' },
  { id: 'verifier',   label: 'pytest Verifier',    sub: 'Evidence-based · ≥80% pass rate',  color: '#4ade80' },
  { id: 'memory',     label: 'Memory Engine',      sub: 'Skills · Facts · Episodic · CRAG', color: '#c084fc' },
];

// ─── Real module cards from the actual codebase ───────────────────────────
const MODULE_CARDS = [
  {
    num: '01', color: '#a78bfa',
    title: 'Local Clerk',
    file: 'cognition/router.py',
    desc: 'Routes every request through a local Ollama model first. A privacy filter strips secrets before any cloud inference. Falls back to Gemini/Claude only when the local model is insufficient.',
  },
  {
    num: '02', color: '#60a5fa',
    title: 'Queen Council',
    file: 'council_orchestrator.py · 49KB',
    desc: '9 specialist Queens deliberate in parallel: Security, Memory, Planner, Reflection, Testing, Routing, Critique, Project Understanding, Alignment. Each Queen votes independently.',
  },
  {
    num: '03', color: '#34d399',
    title: 'Security Gateway',
    file: 'security/gateway.py',
    desc: 'Every proposed action is classified GREEN (auto-execute), YELLOW (human approval required), or RED (hard block). YELLOW halts the entire pipeline until the operator responds.',
  },
  {
    num: '04', color: '#f59e0b',
    title: 'Cerebellum',
    file: 'cognition/cerebellum.py · 25KB',
    desc: 'After a skill is verified 3+ times at ≥80% success rate, it compiles to a playbook that executes without an LLM call through the full security gateway. Sovereignty is earned, not assumed.',
  },
  {
    num: '05', color: '#f87171',
    title: 'Docker Executor',
    file: 'cognition/executor.py · 31KB',
    desc: 'All code changes happen inside an isolated Docker workspace. Scope-lock prevents writes outside declared boundaries. Every file diff is hashed for audit provenance.',
  },
  {
    num: '06', color: '#4ade80',
    title: 'Memory Engine',
    file: 'memory/ · 26 modules',
    desc: 'Facts DB with contradiction detection. Skills registry with curriculum mining. Episodic memory. Semantic embeddings. CRAG retrieval. A skill demotes and decompiles after 2 consecutive failures.',
  },
];

// ─── Animated request lifecycle ───────────────────────────────────────────
function ArchFlow() {
  const [active, setActive] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    ref.current = setInterval(() => setActive(p => (p + 1) % ARCH_NODES.length), 1500);
    return () => clearInterval(ref.current);
  }, []);

  return (
    <div className="flex flex-col w-full" style={{ gap: 2 }}>
      {ARCH_NODES.map((node, i) => {
        const isActive = active === i;
        const isPast   = i < active;
        return (
          <div key={node.id} className="flex items-stretch gap-3">
            {/* Spine */}
            <div className="flex flex-col items-center flex-shrink-0 w-6">
              <motion.div
                animate={{
                  scale: isActive ? 1.3 : 1,
                  boxShadow: isActive ? `0 0 14px ${node.color}cc` : 'none',
                  backgroundColor: isActive ? node.color : isPast ? node.color + '30' : 'transparent',
                  borderColor: isActive || isPast ? node.color : node.color + '40',
                }}
                transition={{ duration: 0.25 }}
                className="w-[18px] h-[18px] rounded-full border flex-shrink-0 flex items-center justify-center"
              >
                {isPast && !isActive && (
                  <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 12 12">
                    <path d="M2 6l3 3 5-5" stroke={node.color} strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                )}
              </motion.div>
              {i < ARCH_NODES.length - 1 && (
                <motion.div
                  className="w-[1px] flex-1"
                  animate={{ opacity: isActive || isPast ? 0.8 : 0.18 }}
                  style={{ background: `linear-gradient(to bottom, ${node.color}, ${ARCH_NODES[i+1].color}70)`, minHeight: 10 }}
                />
              )}
            </div>

            {/* Label */}
            <motion.div
              className="flex-1 flex flex-col justify-start pb-2"
              animate={{ opacity: isActive ? 1 : isPast ? 0.6 : 0.35 }}
              transition={{ duration: 0.25 }}
            >
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className="text-[11px] font-semibold leading-tight"
                  style={{ color: isActive || isPast ? node.color : node.color + '80' }}
                >
                  {node.label}
                </span>
                <AnimatePresence>
                  {isActive && (
                    <motion.span
                      key="badge"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-widest"
                      style={{ background: node.color + '25', color: node.color, border: `1px solid ${node.color}50` }}
                    >
                      processing
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <span className="text-[9px] text-gray-600 font-mono mt-0.5 leading-tight">{node.sub}</span>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Module card ──────────────────────────────────────────────────────────
function ModuleCard({ card, index, isActive, onToggle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: index * 0.06, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      onClick={onToggle}
      className="relative cursor-pointer rounded-2xl overflow-hidden group transition-all duration-300"
      style={{
        background: isActive
          ? `linear-gradient(135deg, ${card.color}0d, #070d1e)`
          : 'rgba(7,13,30,0.88)',
        border: `1px solid ${isActive ? card.color + '40' : 'rgba(255,255,255,0.07)'}`,
        boxShadow: isActive ? `0 0 28px ${card.color}18, inset 0 0 24px ${card.color}06` : 'none',
      }}
    >
      {/* Top accent bar */}
      <motion.div
        className="absolute top-0 left-0 right-0 h-[1.5px]"
        animate={{ opacity: isActive ? 1 : 0 }}
        style={{ background: `linear-gradient(90deg, transparent, ${card.color}, transparent)` }}
      />

      <div className="p-5">
        {/* Header row */}
        <div className="flex items-start justify-between mb-3 gap-2">
          <span
            className="text-[28px] font-black tabular-nums leading-none transition-colors duration-300"
            style={{ color: isActive ? card.color + 'aa' : card.color + '30' }}
          >
            {card.num}
          </span>
          <span
            className="text-[9px] font-mono px-2 py-1 rounded-lg border leading-tight text-right mt-1"
            style={{
              borderColor: card.color + '28',
              background: card.color + '08',
              color: isActive ? card.color + 'cc' : '#4b5563',
            }}
          >
            {card.file}
          </span>
        </div>

        {/* Title */}
        <h4
          className="text-[13px] font-bold mb-2 leading-tight transition-all duration-300"
          style={{ color: isActive ? '#ffffff' : '#d1d5db' }}
        >
          {card.title}
        </h4>

        {/* Description — always visible, expands on active */}
        <AnimatePresence initial={false}>
          <motion.p
            key={isActive ? 'open' : 'closed'}
            initial={false}
            animate={{ height: 'auto', opacity: 1 }}
            className="text-[11px] leading-relaxed overflow-hidden"
            style={{ color: isActive ? '#d1d5db' : '#6b7280' }}
          >
            {isActive ? card.desc : card.desc.slice(0, 72) + '…'}
          </motion.p>
        </AnimatePresence>

        {/* Toggle hint */}
        <div
          className="mt-3 flex items-center gap-1 text-[9px] font-mono transition-colors duration-200"
          style={{ color: isActive ? card.color + '99' : '#374151' }}
        >
          <motion.span animate={{ rotate: isActive ? 180 : 0 }} transition={{ duration: 0.2 }}>▼</motion.span>
          <span>{isActive ? 'collapse' : 'expand'}</span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main section ─────────────────────────────────────────────────────────
export default function FlagshipGagos() {
  const [activeCard, setActiveCard] = useState(null);

  return (
    <section
      id="flagship"
      className="relative py-28 px-4"
      style={{ maxWidth: 1380, margin: '0 auto' }}
    >
      {/* Deep ambient glows */}
      <div className="absolute top-1/3 left-0 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 70%)', filter: 'blur(40px)' }} />
      <div className="absolute bottom-1/4 right-0 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 70%)', filter: 'blur(40px)' }} />

      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10"
      >
        {/* ── Header ─────────────────────────────────────── */}
        <div className="flex flex-wrap items-start justify-between gap-5 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-[0.15em]"
                style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(167,139,250,0.3)', color: '#c4b5fd' }}>
                <motion.span
                  className="w-2 h-2 rounded-full bg-purple-400"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                Flagship · Active Development
              </span>
              <span className="text-[11px] font-mono" style={{ color: '#4b5563' }}>
                2 months · 50% complete
              </span>
            </div>

            <h2 className="font-black tracking-tight leading-none mb-3"
              style={{ fontSize: 'clamp(2.4rem, 6vw, 4.5rem)' }}>
              <span style={{ color: '#f8fafc' }}>GAGOS</span>
              <span className="ml-3" style={{
                background: 'linear-gradient(110deg, #a78bfa, #60a5fa, #34d399)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                AI-OS
              </span>
            </h2>

            <p className="text-sm leading-relaxed max-w-lg" style={{ color: '#9ca3af' }}>
              A local-first sovereign cognitive operating system — memory, verification,
              human authority gates, and a living 3D brain frontend.
            </p>
          </div>

          <a
            href="https://github.com/swap821/ai-editor"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2.5 font-bold text-xs uppercase tracking-widest transition-all duration-200 active:scale-95"
            style={{
              padding: '11px 22px',
              borderRadius: 14,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.12)',
              color: '#e2e8f0',
              marginTop: 4,
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(167,139,250,0.5)'; e.currentTarget.style.background = 'rgba(139,92,246,0.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
          >
            <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
            </svg>
            View on GitHub
          </a>
        </div>

        {/* ── Main 2-col ──────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">

          {/* LEFT — request lifecycle */}
          <div
            className="lg:col-span-4 rounded-2xl p-5"
            style={{
              background: 'rgba(3,7,20,0.92)',
              border: '1px solid rgba(255,255,255,0.07)',
              backdropFilter: 'blur(24px)',
            }}
          >
            <div className="flex items-center justify-between mb-5">
              <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.14em]" style={{ color: '#4b5563' }}>
                Request Lifecycle
              </span>
              <span className="flex items-center gap-1.5 text-[10px] font-mono" style={{ color: '#34d399' }}>
                <motion.span
                  className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                  animate={{ opacity: [1, 0.2, 1] }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                />
                live trace
              </span>
            </div>
            <ArchFlow />
          </div>

          {/* RIGHT — 3D organism */}
          <div
            className="lg:col-span-8 relative rounded-2xl overflow-hidden"
            style={{
              background: 'rgba(0,0,0,0.5)',
              border: '1px solid rgba(139,92,246,0.18)',
              boxShadow: '0 0 60px rgba(139,92,246,0.08)',
              minHeight: 440,
            }}
          >
            {/* HUD corners */}
            <div className="absolute top-3.5 left-3.5 z-10 flex items-center gap-2">
              <span className="text-[9px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-lg"
                style={{ background: 'rgba(0,0,0,0.65)', border: '1px solid rgba(139,92,246,0.25)', color: '#a78bfa', backdropFilter: 'blur(8px)' }}>
                Living Mirror
              </span>
              <span className="text-[9px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-lg"
                style={{ background: 'rgba(0,0,0,0.65)', border: '1px solid rgba(255,255,255,0.08)', color: '#6b7280', backdropFilter: 'blur(8px)' }}>
                Interactive · drag to rotate
              </span>
            </div>

            <div className="absolute top-3.5 right-3.5 z-10 flex gap-1.5">
              {[['Voronoi Cortex', '#a78bfa'], ['PostFX Bloom', '#60a5fa'], ['ACES Filmic', '#34d399']].map(([label, color]) => (
                <span key={label} className="text-[9px] font-mono px-2 py-1 rounded-md"
                  style={{ background: 'rgba(0,0,0,0.65)', border: `1px solid ${color}30`, color, backdropFilter: 'blur(8px)' }}>
                  {label}
                </span>
              ))}
            </div>

            <AuthenticSuperbrain />

            {/* Bottom cortex region legend */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between px-4 py-2.5 rounded-xl"
              style={{ background: 'rgba(0,0,0,0.75)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(12px)' }}>
              {[['#19d4f0','Parietal · Attention'],['#ff3b28','Frontal · Planning'],['#9b3bff','Occipital · Memory'],['#36f07a','Temporal · Tools']].map(([c, label]) => (
                <span key={label} className="flex items-center gap-1.5 text-[9px] font-mono" style={{ color: '#9ca3af' }}>
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: c, boxShadow: `0 0 5px ${c}` }} />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── Module cards ──────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mb-6">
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

        {/* ── Tech stack ──────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-2 pt-5"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <span className="text-[9px] font-mono uppercase tracking-[0.15em] mr-1" style={{ color: '#374151' }}>Stack</span>
          {['Python 3.11','FastAPI','Ollama','Gemini · Claude','Docker','pytest','Three.js','React Three Fiber','Monaco Editor','SQLite','FAISS'].map(t => (
            <span
              key={t}
              className="text-[10px] font-mono px-2.5 py-1 rounded-full transition-all duration-200 cursor-default"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', color: '#6b7280' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(167,139,250,0.35)'; e.currentTarget.style.color = '#d1d5db'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = '#6b7280'; }}
            >
              {t}
            </span>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
