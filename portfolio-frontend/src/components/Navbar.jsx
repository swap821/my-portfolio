import { useState, useEffect } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  // Framer Motion hook for scroll progress
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const navLinks = [
    { name: 'Skills', href: '#skills' },
    { name: 'Projects', href: '#projects' },
    { name: 'Contact', href: '#contact' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      // Only check the math, but prevent React from re-rendering hundreds of times
      const scrolled = window.scrollY > 50;
      if (scrolled !== isScrolled) {
        setIsScrolled(scrolled);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isScrolled]);

  // Intersection Observer for Active Section Highlighting
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );

    const sections = navLinks.map((link) => document.querySelector(link.href)).filter(Boolean);
    sections.forEach((section) => observer.observe(section));

    return () => {
      sections.forEach((section) => observer.unobserve(section));
    };
  }, []);

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isMenuOpen]);

  const menuVariants = {
    closed: {
      opacity: 0,
      y: "-100%",
      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
    },
    open: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
    }
  };

  const linkContainerVariants = {
    open: {
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    },
    closed: {
      transition: { staggerChildren: 0.05, staggerDirection: -1 }
    }
  };

  const linkVariants = {
    open: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
    closed: { opacity: 0, y: 20, transition: { duration: 0.4, ease: "easeIn" } }
  };

  return (
    <>
      {/* Scroll Progress Indicator */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500 z-[600] origin-left pointer-events-none"
        style={{ scaleX }}
      />

      <motion.nav 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className={`fixed top-0 left-0 w-full z-[500] transition-all duration-500 pointer-events-none ${
          isScrolled ? 'py-4' : 'py-6'
        }`}
      >
        {/* Background Layer */}
        <div 
          className={`absolute inset-0 w-full h-full bg-[#030712]/90 backdrop-blur-xl border-b border-white/5 shadow-[0_10px_30px_rgba(0,0,0,0.8)] transition-opacity duration-500 pointer-events-none z-0 ${
            isScrolled || isMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
        ></div>

        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center relative z-10">
          
          {/* Left Side: Logo */}
          <a href="#hero" className="text-white font-extrabold text-2xl tracking-tighter pointer-events-auto cursor-none group" onClick={() => setIsMenuOpen(false)}>
            Swapnil<span className="text-blue-500 group-hover:text-purple-500 transition-colors duration-300">.</span>
          </a>

          {/* Middle: Page Routing (Desktop) */}
          <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full backdrop-blur-md pointer-events-auto shadow-lg">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href.substring(1);
              return (
                <a 
                  key={link.name}
                  href={link.href}
                  className={`relative px-4 py-1.5 text-sm font-semibold transition-colors duration-300 cursor-none group ${
                    isActive ? 'text-white' : 'text-gray-300 hover:text-white'
                  }`}
                >
                  <span className="relative z-10">{link.name}</span>
                  {/* Hover & Active Pill Effect */}
                  <span className={`absolute inset-0 rounded-full transition-all duration-300 ease-out ${
                    isActive ? 'bg-white/20 scale-100 opacity-100' : 'bg-white/10 scale-50 opacity-0 group-hover:scale-100 group-hover:opacity-100'
                  }`}></span>
                </a>
              );
            })}
          </div>

          {/* Right Side: Social Icons & Hamburger */}
          <div className="flex items-center gap-3 md:gap-4 pointer-events-auto">
            
            <div className="hidden sm:flex gap-3">
              {/* GITHUB */}
              <a 
                href="https://github.com/swap821" 
                target="_blank" 
                rel="noreferrer"
                className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-900/80 border border-gray-700/50 backdrop-blur-md hover:bg-white/10 hover:scale-110 transition-all shadow-lg text-gray-300 hover:text-white cursor-none"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
              </a>
              
              {/* LINKEDIN */}
              <a 
                href="https://www.linkedin.com/in/swapnil-kumar-73a68a308" 
                target="_blank" 
                rel="noreferrer"
                className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-900/80 border border-gray-700/50 backdrop-blur-md hover:bg-[#0A66C2]/20 hover:border-[#0A66C2]/50 hover:scale-110 transition-all shadow-lg text-gray-300 hover:text-[#0A66C2] cursor-none"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
              </a>

              {/* GMAIL */}
              <a 
                href="mailto:kumarswapnil82@gmail.com" 
                className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-900/80 border border-gray-700/50 backdrop-blur-md hover:bg-red-500/10 hover:border-red-400/50 hover:scale-110 transition-all shadow-lg text-gray-300 hover:text-red-400 cursor-none"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                </svg>
              </a>
            </div>

            {/* Hamburger Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 rounded-full bg-gray-900/80 border border-gray-700/50 backdrop-blur-md hover:bg-white/10 transition-all shadow-lg text-white cursor-none z-50 focus:outline-none"
              aria-label="Toggle Menu"
            >
              <motion.span
                animate={isMenuOpen ? { rotate: 45, y: 8 } : { rotate: 0, y: 0 }}
                className="w-5 h-0.5 bg-white block rounded-full transition-transform"
              />
              <motion.span
                animate={isMenuOpen ? { opacity: 0 } : { opacity: 1 }}
                className="w-5 h-0.5 bg-white block rounded-full transition-opacity"
              />
              <motion.span
                animate={isMenuOpen ? { rotate: -45, y: -8 } : { rotate: 0, y: 0 }}
                className="w-5 h-0.5 bg-white block rounded-full transition-transform"
              />
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu Drawer */}
      <motion.div
        initial="closed"
        animate={isMenuOpen ? "open" : "closed"}
        variants={menuVariants}
        className="fixed inset-0 z-[400] bg-[#030712]/95 backdrop-blur-2xl flex flex-col justify-center items-center md:hidden pointer-events-auto"
      >
        <motion.div 
          variants={linkContainerVariants}
          className="flex flex-col items-center gap-8"
        >
          {navLinks.map((link) => {
            const isActive = activeSection === link.href.substring(1);
            return (
              <motion.a
                key={link.name}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                variants={linkVariants}
                className={`text-4xl font-bold tracking-tight cursor-none ${
                  isActive ? 'text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500' : 'text-gray-300 hover:text-white'
                }`}
              >
                {link.name}
              </motion.a>
            );
          })}
          
          <motion.div variants={linkVariants} className="flex gap-6 mt-8">
            <a href="https://github.com/swap821" target="_blank" rel="noreferrer" className="text-gray-400 hover:text-white transition-colors cursor-none">
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
            </a>
            <a href="https://www.linkedin.com/in/swapnil-kumar-73a68a308" target="_blank" rel="noreferrer" className="text-gray-400 hover:text-[#0A66C2] transition-colors cursor-none">
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
            </a>
            <a href="mailto:kumarswapnil82@gmail.com" className="text-gray-400 hover:text-red-400 transition-colors cursor-none">
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
              </svg>
            </a>
          </motion.div>
        </motion.div>
      </motion.div>
    </>
  );
};

export default Navbar;