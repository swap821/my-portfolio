import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AuthenticSuperbrain from './gagos-organism/AuthenticSuperbrain';

const gagosLogs = [
  "[BOOT] GAGOS Kernel Initialized v0.5.0-alpha",
  "[CLERK] Local Clerk connected (Ollama @ granite3.2:2b)",
  "[AUTH] Sovereign Identity verified: Human Principal #001",
  "[POLICY] Constitutional Invariants Law I - XIV ACTIVE",
  "[GATEWAY] Scanning egress payload for secrets... CLEAN",
  "[COUNCIL] Queen Council deliberating mission scope...",
  "[EXEC] Staged isolated container spawned (ID: worker-9942)",
  "[PROOF] Evidence verification succeeded (Coverage: 98.4%)",
  "[MEMORY] Expert trajectory promoted to local skill registry"
];

const FlagshipGagos = () => {
  const [logIndex, setLogIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setLogIndex((prev) => (prev + 1) % gagosLogs.length);
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="flagship" className="relative py-24 px-6 max-w-7xl mx-auto z-20 overflow-hidden">
      {/* Background Cyber Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl h-[500px] bg-purple-600/10 blur-[160px] rounded-full pointer-events-none z-0"></div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 bg-[#050914]/90 backdrop-blur-2xl border border-purple-500/30 rounded-3xl p-6 lg:p-10 shadow-[0_0_80px_rgba(168,85,247,0.15)] overflow-hidden"
      >
        {/* Header HUD */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 border-b border-purple-500/20 pb-6">
          <div className="flex items-center gap-3">
            <span className="px-3.5 py-1.5 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-300 font-black text-xs tracking-wider uppercase flex items-center gap-2 shadow-[0_0_20px_rgba(168,85,247,0.3)]">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-ping"></span>
              Flagship Project (In Active Development)
            </span>
            <span className="text-gray-400 text-xs font-mono">50% Completed • 2 Months Sprint</span>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-purple-400">
            <span className="flex items-center gap-1.5 bg-black/50 px-3 py-1.5 rounded-lg border border-purple-900/60">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              Living Mirror WebGL
            </span>
          </div>
        </div>

        {/* Main Grid: 3D Core Canvas + Interactive Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Title + Holographic Terminal */}
          <div className="lg:col-span-6 flex flex-col justify-between h-full">
            <div>
              <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4 leading-tight">
                GAGOS — <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">Governed Agentic OS</span>
              </h2>
              <p className="text-gray-300 text-sm md:text-base leading-relaxed mb-6">
                A Local-First Sovereign Intelligence Operating System that decouples raw AI reasoning from deterministic execution authority. Built with Python, FastAPI, and a Three.js 3D Living Mirror.
              </p>
            </div>

            {/* Holographic Terminal */}
            <div className="bg-[#02050e] border border-purple-500/30 rounded-2xl p-4 font-mono text-xs shadow-inner relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-purple-900/50 pb-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
                  <span className="text-gray-500 ml-2 text-[10px]">gagos-telemetry.log</span>
                </div>
                <span className="text-purple-400/60 text-[10px]">LIVE KERNEL FEED</span>
              </div>

              <div className="space-y-1.5 min-h-[140px]">
                {gagosLogs.slice(0, logIndex + 1).map((log, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`${i === logIndex ? 'text-purple-300 font-bold' : 'text-gray-500'}`}
                  >
                    {log}
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: WebGL Interactive 3D Canvas */}
          <div className="lg:col-span-6 relative rounded-2xl bg-gradient-to-b from-purple-950/20 to-black/40 border border-purple-500/20 p-2 overflow-hidden shadow-2xl">
            <div className="absolute top-4 left-4 z-10 text-[10px] font-mono uppercase tracking-widest text-purple-400 bg-black/60 px-2.5 py-1 rounded-md border border-purple-900/50">
              Interactive 3D Kernel View (Drag to rotate)
            </div>
            
            <AuthenticSuperbrain />

            {/* Floating Labels over 3D Core */}
            <div className="absolute bottom-4 left-4 right-4 z-10 flex justify-between text-[11px] font-mono text-gray-400 bg-black/70 backdrop-blur-md p-3 rounded-xl border border-purple-500/20">
              <div><span className="text-purple-400 font-bold">Core:</span> Local Clerk</div>
              <div><span className="text-blue-400 font-bold">Rings:</span> Queen Council</div>
              <div><span className="text-pink-400 font-bold">Particles:</span> Mission Workers</div>
            </div>
          </div>

        </div>

        {/* 4 Architecture Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          <div className="bg-[#0b1329]/80 border border-purple-500/20 rounded-2xl p-5 hover:border-purple-500/50 transition-all hover:-translate-y-1">
            <div className="text-purple-400 text-xl font-bold mb-1">01. Local Clerk</div>
            <h4 className="text-white font-bold text-sm mb-1">Ollama Compact Model</h4>
            <p className="text-gray-400 text-xs leading-normal">
              Classifies requests and sanitizes secret context locally before cloud inference.
            </p>
          </div>

          <div className="bg-[#0b1329]/80 border border-purple-500/20 rounded-2xl p-5 hover:border-purple-500/50 transition-all hover:-translate-y-1">
            <div className="text-blue-400 text-xl font-bold mb-1">02. Queen Council</div>
            <h4 className="text-white font-bold text-sm mb-1">Deliberative Organs</h4>
            <p className="text-gray-400 text-xs leading-normal">
              Permanent specialist organs governing security, memory, and verification contracts.
            </p>
          </div>

          <div className="bg-[#0b1329]/80 border border-purple-500/20 rounded-2xl p-5 hover:border-purple-500/50 transition-all hover:-translate-y-1">
            <div className="text-pink-400 text-xl font-bold mb-1">03. Bounded Execution</div>
            <h4 className="text-white font-bold text-sm mb-1">Isolated Sandbox</h4>
            <p className="text-gray-400 text-xs leading-normal">
              Temporary workers execute changes inside isolated docker environments with provenance tracking.
            </p>
          </div>

          <div className="bg-[#0b1329]/80 border border-purple-500/20 rounded-2xl p-5 hover:border-purple-500/50 transition-all hover:-translate-y-1">
            <div className="text-emerald-400 text-xl font-bold mb-1">04. Living Mirror</div>
            <h4 className="text-white font-bold text-sm mb-1">Three.js 3D Body</h4>
            <p className="text-gray-400 text-xs leading-normal">
              Real-time 3D organism built with React Three Fiber reflecting authentic operational backend states.
            </p>
          </div>
        </div>

        {/* Footer Bar & Call to Action */}
        <div className="flex flex-wrap items-center justify-between gap-6 mt-8 pt-6 border-t border-purple-500/20">
          <div className="flex flex-wrap gap-2">
            {['Python 3.11', 'FastAPI', 'Three.js', 'React Three Fiber', 'Monaco Editor', 'Tailwind v4', 'Docker'].map((tech, i) => (
              <span key={i} className="px-3 py-1 bg-purple-950/40 text-purple-200 border border-purple-800/50 text-[11px] font-mono rounded-full">
                {tech}
              </span>
            ))}
          </div>

          <a
            href="https://github.com/swap821/ai-editor"
            target="_blank"
            rel="noreferrer"
            className="px-6 py-3 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-[0_0_25px_rgba(168,85,247,0.4)] active:scale-95 transition-all flex items-center gap-2"
          >
            Explore GAGOS Codebase on GitHub
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </a>
        </div>
      </motion.div>
    </section>
  );
};

export default FlagshipGagos;
