import React from 'react';
import { motion } from 'framer-motion';

const FlagshipGagos = () => {
  return (
    <section id="flagship" className="relative py-20 px-6 max-w-7xl mx-auto z-20">
      {/* Background Cyber Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-[400px] bg-purple-600/10 blur-[140px] rounded-full pointer-events-none z-0"></div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 bg-[#080d1a]/90 backdrop-blur-2xl border border-purple-500/30 rounded-3xl p-8 lg:p-12 shadow-[0_0_50px_rgba(168,85,247,0.15)] overflow-hidden"
      >
        {/* Animated Gradient Border Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent pointer-events-none" />

        {/* Badge & Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <span className="px-3.5 py-1.5 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-300 font-extrabold text-xs tracking-wider uppercase flex items-center gap-2 shadow-[0_0_15px_rgba(168,85,247,0.3)]">
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse"></span>
              Flagship Project (In Active Development)
            </span>
            <span className="text-gray-400 text-xs font-mono">50% Completed • 2 Months Sprint</span>
          </div>
          <span className="text-xs font-mono text-purple-400/80 bg-black/40 px-3 py-1 rounded-lg border border-purple-900/50">
            System Architecture: Sovereign OS
          </span>
        </div>

        {/* Title & Tagline */}
        <div className="max-w-3xl mb-8">
          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4 leading-tight">
            GAGOS — <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">Governed Agentic Guided OS</span>
          </h2>
          <p className="text-gray-300 text-sm md:text-base leading-relaxed">
            A Local-First Sovereign Intelligence Operating System that decouples raw AI power from deterministic authority. Built with Python, FastAPI, and a Three.js / React Fiber 3D "Living Mirror" frontend.
          </p>
        </div>

        {/* 4 Architecture Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <div className="bg-[#0f172a]/80 border border-purple-500/20 rounded-2xl p-5 hover:border-purple-500/50 transition-all">
            <div className="text-purple-400 text-xl font-bold mb-2">01. Local Clerk</div>
            <h4 className="text-white font-bold text-sm mb-1">Ollama Compact Model</h4>
            <p className="text-gray-400 text-xs leading-normal">
              Acts as a persistent constitutional clerk to classify requests and sanitize secret context before cloud inference.
            </p>
          </div>

          <div className="bg-[#0f172a]/80 border border-purple-500/20 rounded-2xl p-5 hover:border-purple-500/50 transition-all">
            <div className="text-purple-400 text-xl font-bold mb-2">02. Queen Council</div>
            <h4 className="text-white font-bold text-sm mb-1">Deliberative Organs</h4>
            <p className="text-gray-400 text-xs leading-normal">
              Permanent specialist organs governing security, memory, planning, and verification trajectory contracts.
            </p>
          </div>

          <div className="bg-[#0f172a]/80 border border-purple-500/20 rounded-2xl p-5 hover:border-purple-500/50 transition-all">
            <div className="text-purple-400 text-xl font-bold mb-2">03. Bounded Execution</div>
            <h4 className="text-white font-bold text-sm mb-1">Isolated Sandbox</h4>
            <p className="text-gray-400 text-xs leading-normal">
              Temporary mission workers execute changes inside isolated docker environments with strict provenance tracking.
            </p>
          </div>

          <div className="bg-[#0f172a]/80 border border-purple-500/20 rounded-2xl p-5 hover:border-purple-500/50 transition-all">
            <div className="text-purple-400 text-xl font-bold mb-2">04. Living Mirror</div>
            <h4 className="text-white font-bold text-sm mb-1">Three.js 3D Body</h4>
            <p className="text-gray-400 text-xs leading-normal">
              A real-time 3D organism built with React Three Fiber reflecting authentic operational backend states.
            </p>
          </div>
        </div>

        {/* Footer Bar & Call to Action */}
        <div className="flex flex-wrap items-center justify-between gap-6 pt-6 border-t border-purple-500/20">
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
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-[0_0_20px_rgba(168,85,247,0.4)] active:scale-95 transition-all flex items-center gap-2"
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
