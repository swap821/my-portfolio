import React from 'react';
import { motion } from 'framer-motion';
import MagneticButton from './MagneticButton';

const Particle = ({ x, y, size, duration, delay }) => (
  <motion.div
    className="absolute rounded-full bg-blue-400/40 blur-[1px]"
    style={{
      width: size,
      height: size,
      left: x,
      top: y,
    }}
    animate={{
      y: [0, -30, 0],
      x: [0, 15, 0],
      opacity: [0.1, 0.7, 0.1],
      scale: [1, 1.5, 1],
    }}
    transition={{
      duration: duration,
      repeat: Infinity,
      delay: delay,
      ease: "easeInOut",
    }}
  />
);

const Hero = () => {
  const particles = [
    { x: "10%", y: "20%", size: 6, duration: 4, delay: 0 },
    { x: "80%", y: "15%", size: 8, duration: 5, delay: 1 },
    { x: "25%", y: "70%", size: 5, duration: 3.5, delay: 0.5 },
    { x: "85%", y: "60%", size: 10, duration: 6, delay: 2 },
    { x: "50%", y: "10%", size: 4, duration: 4.5, delay: 0.2 },
    { x: "15%", y: "85%", size: 7, duration: 5.5, delay: 1.5 },
    { x: "70%", y: "80%", size: 6, duration: 4, delay: 0.8 },
    { x: "40%", y: "85%", size: 8, duration: 5, delay: 2.5 },
    { x: "90%", y: "30%", size: 5, duration: 3, delay: 1.2 },
    { x: "30%", y: "40%", size: 9, duration: 5.2, delay: 0.7 },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      }
    }
  };

  const eyebrowVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.6, ease: "easeOut" } 
    }
  };

  const nameWords = "Swapnil Kumar.".split(' ');
  
  const nameContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      }
    }
  };

  const letterVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.8 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 150,
        damping: 16
      }
    }
  };

  const subtitleVariants = {
    hidden: { opacity: 0, x: 50 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 18
      }
    }
  };

  const descContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const lineVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" }
    }
  };

  const ctaContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const buttonVariants = {
    hidden: { opacity: 0, scale: 0.8, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 18
      }
    }
  };

  return (
    <section id="hero" className="relative w-full min-h-screen flex flex-col items-center justify-center bg-transparent pt-20 pb-10 px-6 overflow-hidden">
      <style>
        {`
          @keyframes gradient-shift {
            0%, 100% {
              background-position: 0% 50%;
            }
            50% {
              background-position: 100% 50%;
            }
          }
          .animate-kinetic-text {
            background-size: 300% 300%;
            animation: gradient-shift 5s ease infinite;
          }
        `}
      </style>

      {/* Background Particles */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {particles.map((p, i) => (
          <Particle key={i} {...p} />
        ))}
      </div>

      <motion.div 
        className="max-w-4xl mx-auto text-center z-10 w-full"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.p 
          variants={eyebrowVariants}
          className="text-blue-300 font-mono text-lg mb-4 tracking-widest drop-shadow-sm"
        >
          Hi there, I am
        </motion.p>
        
        <motion.h1
          variants={nameContainerVariants}
          aria-label="Swapnil Kumar."
          className="mb-4 flex justify-center flex-wrap gap-x-4 md:gap-x-6"
        >
          {nameWords.map((word, wordIndex) => (
            <span key={wordIndex} className="inline-flex whitespace-nowrap" aria-hidden="true">
              {word.split('').map((letter, index) => (
                <motion.span
                  key={index}
                  variants={letterVariants}
                  className="text-5xl sm:text-6xl md:text-8xl font-extrabold pb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-300 to-blue-200 animate-kinetic-text drop-shadow-[0_0_15px_rgba(59,130,246,0.4)]"
                  style={{ display: "inline-block" }}
                >
                  {letter}
                </motion.span>
              ))}
            </span>
          ))}
        </motion.h1>

        <motion.h2 
          variants={subtitleVariants}
          className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-gray-200 via-blue-200 to-slate-400 mb-8 drop-shadow-md"
        >
          Full-stack developer building safe, testable AI tools.
        </motion.h2>

        <motion.div 
          variants={descContainerVariants}
          className="text-gray-300 text-base sm:text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-12"
        >
          <motion.p variants={lineVariants} className="mb-2">
            BCA student at <span className="text-blue-400 font-semibold">Manipal University Jaipur</span>, looking for a software engineering internship.
          </motion.p>
          <motion.p variants={lineVariants}>
            I'm building <span className="text-blue-400 font-semibold">GAGOS</span>, an AI agent runtime in Python where every risky action needs a check or a human yes. I also ship full-stack apps in React and Node.js.
          </motion.p>
        </motion.div>

        <motion.div 
          variants={ctaContainerVariants}
          className="flex flex-col sm:flex-row flex-wrap gap-4 md:gap-6 justify-center items-center"
        >
          <MagneticButton>
            <motion.a 
              variants={buttonVariants}
              href="#projects" 
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="group flex items-center gap-3 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold transition-colors shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:shadow-[0_0_30px_rgba(37,99,235,0.6)]"
            >
              See My Work
              <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </motion.a>
          </MagneticButton>
          
          <MagneticButton>
            <motion.a 
              variants={buttonVariants}
              href="https://github.com/swap821" 
              target="_blank" 
              rel="noreferrer" 
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-3 px-8 py-4 bg-gray-900/80 hover:bg-gray-800 text-white border border-gray-700 rounded-lg font-bold transition-colors backdrop-blur-sm"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
              </svg>
              View GitHub
            </motion.a>
          </MagneticButton>

          <MagneticButton>
            <motion.a 
              variants={buttonVariants}
              href="/Resume.pdf" 
              download="Swapnil_Kumar_Resume.pdf"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-3 px-8 py-4 bg-transparent hover:bg-white/5 text-blue-400 hover:text-blue-300 border border-blue-500/50 hover:border-blue-400 rounded-lg font-bold transition-colors backdrop-blur-sm shadow-[0_0_10px_rgba(59,130,246,0.1)] hover:shadow-[0_0_20px_rgba(59,130,246,0.3)]"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download Resume
            </motion.a>
          </MagneticButton>
        </motion.div>
      </motion.div>

      {/* Smooth scroll indicator */}
      <motion.div 
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-gray-500"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </motion.div>
    </section>
  );
};

export default Hero;