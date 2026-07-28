import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AuthenticSuperbrain from './gagos-organism/AuthenticSuperbrain';

// ─── Real architecture nodes pulled from aios/ codebase ───────────────────
const ARCH_NODES = [
  { id: 'input',    label: 'User Directive',     sub: 'Natural language task',           color: '#94a3b8', icon: '▶' },
  { id: 'clerk',    label: 'Local Clerk',         sub: 'Ollama · Privacy Filter · Router', color: '#a78bfa', icon: '🔍' },
  { id: 'council',  label: 'Queen Council',       sub: '9 Specialist Queens in parallel',  color: '#60a5fa', icon: '♛' },
  { id: 'gateway',  label: 'Security Gateway',    sub: 'GREEN / YELLOW / RED triage',     color: '#34d399', icon: '🛡' },
  { id: 'cerebellum',label: 'Cerebellum',         sub: 'Playbook replay · 0 LLM calls',   color: '#f59e0b', icon: '⚡' },
  { id: 'executor', label: 'Docker Executor',     sub: 'Isolated sandbox · Scope-locked', color: '#f87171', icon: '📦' },
  { id: 'verifier', label: 'pytest Verifier',     sub: 'Evidence-based · ≥80% pass rate', color: '#4ade80', icon: '✓' },
  { id: 'memory',   label: 'Memory Engine',       sub: 'Skills · Facts · Episodic · CRAG',color: '#c084fc', icon: '🧠' },
];

// ─── Real module cards ────────────────────────────────────────────────────
const MODULE_CARDS = [
  {
    num: '01',
    color: '#a78bfa',
    title: 'Local Clerk',
    file: 'cognition/router.py',
    desc: 'Routes every request through a local Ollama model first. A privacy filter strips secrets before any cloud inference. Falls back to Gemini/Claude only when the local model is insufficient.',
  },
  {
    num: '02',
    color: '#60a5fa',
    title: 'Queen Council',
    file: 'council/council_orchestrator.py (49KB)',
    desc: '9 specialist Queens deliberate in parallel: Security, Memory, Planner, Reflection, Testing, Routing, Critique, Project Understanding, Alignment. Each Queen votes independently.',
  },
  {
    num: '03',
    color: '#34d399',
    title: 'Security Gateway',
    file: 'security/gateway.py + scope_lock.py',
    desc: 'Every proposed action is classified GREEN (auto-execute), YELLOW (human approval required), or RED (hard block). YELLOW halts the entire pipeline until the operator responds.',
  },
  {
    num: '04',
    color: '#f59e0b',
    title: 'Cerebellum',
    file: 'cognition/cerebellum.py (25KB)',
    desc: 'After a skill is verified 3+ times at ≥80% success rate, it compiles to a playbook that executes without an LLM call through the full security gateway. Sovereignty is earned, not assumed.',
  },
  {
    num: '05',
    color: '#f87171',
    title: 'Docker Executor',
    file: 'cognition/executor.py (31KB)',
    desc: 'All code changes happen inside an isolated Docker workspace. Scope-lock prevents writes outside declared boundaries. Every file diff is hashed for audit provenance.',
  },
  {
    num: '06',
    color: '#4ade80',
    title: 'Memory Engine',
    file: 'memory/ (26 modules)',
    desc: 'Facts DB with contradiction detection. Skills registry with curriculum mining. Episodic memory. Semantic embeddings. CRAG for retrieval. A skill demotes and decompiles after 2 consecutive failures.',
  },
];

// ─── Animated architecture flow ───────────────────────────────────────────
function ArchFlow() {
  const [activeNode, setActiveNode] = useState(0);
  const [signal, setSignal] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setActiveNode(prev => {
        const next = (prev + 1) % ARCH_NODES.length;
        setSignal(next);
        setTimeout(() => setSignal(null), 600);
        return next;
      });
    }, 1600);
    return () => clearInterval(timerRef.current);
  }, []);

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {ARCH_NODES.map((node, i) => (
        <div key={node.id} className="flex items-start gap-3 group">
          {/* Spine + connector */}
          <div className="flex flex-col items-center flex-shrink-0" style={{ width: 28 }}>
            <motion.div
              animate={{
                scale: activeNode === i ? 1.35 : 1,
                boxShadow: activeNode === i ? `0 0 12px ${node.color}` : '0 0 0px transparent',
              }}
              transition={{ duration: 0.3 }}
              className="w-5 h-5 rounded-full border-2 flex items-center justify-center text-[9px] font-bold flex-shrink-0"
              style={{
                borderColor: node.color,
                backgroundColor: activeNode === i ? node.color + '33' : 'transparent',
                color: node.color,
              }}
            >
              {i + 1}
            </motion.div>
            {i < ARCH_NODES.length - 1 && (
              <motion.div
                className="w-[1px] flex-1 min-h-[10px]"
                style={{ background: `linear-gradient(to bottom, ${node.color}80, ${ARCH_NODES[i+1].color}40)` }}
                animate={{ opacity: activeNode === i ? 1 : 0.3 }}
              />
            )}
          </div>

          {/* Node label */}
          <motion.div
            className="flex-1 pb-1.5"
            animate={{ opacity: activeNode === i ? 1 : 0.45 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold tracking-wide" style={{ color: node.color }}>
                {node.label}
              </span>
              {activeNode === i && (
                <motion.span
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-[9px] px-1.5 py-0.5 rounded-full font-mono"
                  style={{ background: node.color + '22', color: node.color, border: `1px solid ${node.color}44` }}
                >
                  ACTIVE
                </motion.span>
              )}
            </div>
            <div className="text-[10px] text-gray-500 font-mono mt-0.5">{node.sub}</div>
          </motion.div>
        </div>
      ))}
    </div>
  );
}

// ─── Main section ─────────────────────────────────────────────────────────
export default function FlagshipGagos() {
  const [activeCard, setActiveCard] = useState(null);

  return (
    <section id="flagship" className="relative py-24 px-4 max-w-[1400px] mx-auto z-20 overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[700px] h-[500px] bg-purple-700/8 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[500px] h-[400px] bg-blue-700/8 blur-[120px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10"
      >
        {/* ── Header ── */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/30 text-purple-300 text-[11px] font-bold uppercase tracking-widest">
                <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                Flagship · In Active Development
              </span>
              <span className="text-gray-500 text-[11px] font-mono">2 months · 50% complete</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-none">
              GAGOS
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-blue-400 to-emerald-400 ml-3">
                AI-OS
              </span>
            </h2>
            <p className="text-gray-400 text-sm mt-2 max-w-xl">
              A local-first sovereign cognitive operating system — memory, verification, human authority, and a living 3D brain.
            </p>
          </div>
          <a
            href="https://github.com/swap821/ai-editor"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/15 hover:border-purple-400/40 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all active:scale-95"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
            View on GitHub
          </a>
        </div>

        {/* ── Main 2-column layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">

          {/* LEFT: Architecture flow */}
          <div className="lg:col-span-4 bg-[#050914]/95 border border-white/8 rounded-2xl p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-mono font-bold text-gray-400 uppercase tracking-widest">Request Lifecycle</span>
              <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE TRACE
              </span>
            </div>
            <ArchFlow />
          </div>

          {/* CENTER + RIGHT: 3D Organism */}
          <div className="lg:col-span-8 relative rounded-2xl overflow-hidden bg-black/40 border border-purple-500/15 min-h-[420px]">
            {/* Corner labels */}
            <div className="absolute top-3 left-3 z-10 text-[10px] font-mono text-purple-400/70 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-purple-900/40 uppercase tracking-widest">
              Living Mirror · Interactive
            </div>
            <div className="absolute top-3 right-3 z-10 flex gap-2 text-[10px] font-mono">
              <span className="px-2 py-1 bg-black/60 backdrop-blur-sm rounded-lg border border-white/10 text-purple-300">Voronoi Cortex</span>
              <span className="px-2 py-1 bg-black/60 backdrop-blur-sm rounded-lg border border-white/10 text-blue-300">PostFX Bloom</span>
            </div>

            <AuthenticSuperbrain />

            {/* Bottom legend */}
            <div className="absolute bottom-3 left-3 right-3 z-10 flex justify-between text-[10px] font-mono bg-black/70 backdrop-blur-md p-2.5 rounded-xl border border-white/8">
              <span><span className="text-blue-400">●</span> Parietal · Attention</span>
              <span><span className="text-red-400">●</span> Frontal · Planning</span>
              <span><span className="text-purple-400">●</span> Occipital · Memory</span>
              <span><span className="text-emerald-400">●</span> Temporal · Tools</span>
            </div>
          </div>
        </div>

        {/* ── 6 real module cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MODULE_CARDS.map((card, i) => (
            <motion.div
              key={card.num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07, duration: 0.5 }}
              whileHover={{ y: -3, scale: 1.01 }}
              onClick={() => setActiveCard(activeCard === i ? null : i)}
              className="cursor-pointer bg-[#070d1e]/90 border border-white/8 hover:border-white/18 rounded-2xl p-5 transition-all group relative overflow-hidden"
              style={{ boxShadow: activeCard === i ? `0 0 20px ${card.color}22` : 'none' }}
            >
              {/* color accent line */}
              <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, ${card.color}00, ${card.color}, ${card.color}00)` }} />

              <div className="flex items-start justify-between mb-3">
                <span className="text-2xl font-black tabular-nums" style={{ color: card.color + '60' }}>{card.num}</span>
                <span className="text-[9px] font-mono px-2 py-0.5 rounded-md border text-gray-500" style={{ borderColor: card.color + '30', background: card.color + '0a' }}>
                  {card.file}
                </span>
              </div>

              <h4 className="text-sm font-bold text-white mb-1.5 group-hover:text-white transition-colors" style={{ textShadow: activeCard === i ? `0 0 12px ${card.color}80` : 'none' }}>
                {card.title}
              </h4>

              <AnimatePresence>
                {activeCard === i ? (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="text-[11px] text-gray-300 leading-relaxed"
                  >
                    {card.desc}
                  </motion.p>
                ) : (
                  <p className="text-[11px] text-gray-500 leading-relaxed line-clamp-2">{card.desc}</p>
                )}
              </AnimatePresence>

              <div className="mt-3 text-[9px] font-mono text-gray-600 group-hover:text-gray-500 transition-colors">
                {activeCard === i ? '▲ collapse' : '▼ expand'}
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Tech stack strip ── */}
        <div className="flex flex-wrap items-center gap-2 mt-5 pt-5 border-t border-white/8">
          <span className="text-[10px] font-mono text-gray-600 uppercase tracking-widest mr-2">Stack</span>
          {['Python 3.11', 'FastAPI', 'Ollama', 'Gemini / Claude', 'Docker', 'pytest', 'Three.js', 'React Three Fiber', 'Monaco Editor', 'SQLite', 'FAISS'].map((t, i) => (
            <span key={i} className="px-2.5 py-1 bg-white/4 text-gray-400 border border-white/8 text-[10px] font-mono rounded-full hover:border-purple-400/30 hover:text-gray-300 transition-all">
              {t}
            </span>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
