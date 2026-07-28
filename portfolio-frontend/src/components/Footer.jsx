import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const footerRef = useRef(null);

  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 500);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"]
  });
  
  const yPos = useTransform(scrollYProgress, [0, 1], ["-20%", "20%"]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  return (
    <footer ref={footerRef} className="relative w-full border-t border-white/5 bg-[#030712] overflow-hidden pt-32 pb-10">
      
      {/* THE GIANT WATERMARK WITH PARALLAX */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center pointer-events-none opacity-[0.02] select-none">
        <motion.h1 
          style={{ y: yPos }}
          className="text-[12rem] md:text-[20rem] font-black tracking-tighter whitespace-nowrap text-white"
        >
          SWAPNIL
        </motion.h1>
      </div>

      {/* Subtle top glare */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">

        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
          }}
          className="flex flex-col items-center text-center mb-24"
        >
          <h2 className="text-4xl md:text-6xl font-black mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
            {'Ready to build something amazing?'.split(' ').map((word, i) => (
              <motion.span
                key={i}
                variants={{
                  hidden: { opacity: 0, y: 40, rotateX: 45 },
                  visible: { opacity: 1, y: 0, rotateX: 0 }
                }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                style={{ display: 'inline-block', marginRight: '0.3em' }}
              >
                {word}
              </motion.span>
            ))}
          </h2>
          <motion.p 
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 }
            }}
            transition={{ duration: 0.6 }}
            className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10"
          >
            Let's collaborate to create exceptional digital experiences. I'm currently open for new opportunities and freelance projects.
          </motion.p>
          <motion.a 
            variants={{
              hidden: { opacity: 0, scale: 0.5 },
              visible: { opacity: 1, scale: 1 }
            }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(37,99,235,0.6)' }}
            whileTap={{ scale: 0.95 }}
            href="mailto:kumarswapnil82@gmail.com" 
            className="relative group inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-300 bg-blue-600 rounded-full hover:bg-blue-500 cursor-none"
          >
            <span className="mr-2">Let's Work Together</span>
            <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
          </motion.a>
        </motion.div>

        {/* BOTTOM SECTION */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="flex flex-col md:flex-row items-center justify-between gap-8 border-t border-white/10 pt-8"
        >
          
          {/* LEFT: Copyright, Signature & Badge */}
          <motion.div variants={itemVariants} className="flex flex-col items-center md:items-start gap-4">
            <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4">
              <div className="text-gray-500 text-sm font-medium">
                &copy; {currentYear} Designed & Built by
              </div>
              <a 
                href="https://github.com/swap821" 
                target="_blank"
                rel="noopener noreferrer"
                className="relative group inline-block font-black text-lg text-gray-300 hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-400 hover:to-purple-400 transition-all duration-300 cursor-none tracking-wide"
              >
                Swapnil Kumar
                <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-gradient-to-r from-blue-400 to-purple-500 group-hover:w-full transition-all duration-300 rounded-full"></span>
              </a>
            </div>
            
            {/* 5. "Built with" Badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-gray-400 font-medium tracking-wide">
              <span>Built with React + Vite + Framer Motion</span>
            </div>
          </motion.div>

          {/* RIGHT: Socials & Back to Top */}
          <div className="flex items-center gap-6 md:gap-8">
            
            {/* SOCIALS STAGGERED */}
            <motion.div variants={containerVariants} className="flex items-center gap-6 md:gap-8">
              <motion.a 
                variants={itemVariants}
                href="https://github.com/swap821" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-white transition-colors duration-300 cursor-none"
              >
                <svg className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                </svg>
              </motion.a>

              <motion.a 
                variants={itemVariants}
                href="https://www.linkedin.com/in/swapnil-kumar-73a68a308" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-[#0A66C2] transition-colors duration-300 cursor-none"
              >
                <svg className="w-5 h-5 text-gray-500 group-hover:text-[#0A66C2] transition-colors" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
              </motion.a>
            </motion.div>

            {/* BACK TO TOP BUTTON */}
            <div className="ml-4 w-10 h-10 flex items-center justify-center">
              <AnimatePresence>
                {showBackToTop && (
                  <motion.button 
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    transition={{ duration: 0.3 }}
                    onClick={scrollToTop}
                    className="group w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-blue-600 hover:border-blue-400 transition-all duration-300 shadow-lg hover:shadow-[0_0_20px_rgba(37,99,235,0.5)] cursor-none hover:-translate-y-1"
                    aria-label="Scroll back to top"
                  >
                    <svg className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 15l7-7 7 7" />
                    </svg>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;