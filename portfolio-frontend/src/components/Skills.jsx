import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { techIcons, techColors } from './techData';
import { sanityClient } from '../sanityClient';

const defaultSkillsData = [
  {
    category: 'Frontend & UI/UX Motion',
    items: [
      { name: 'React.js', iconKey: 'React', usage: 'Engineered complex UIs and scalable component architectures.', projects: [{ name: 'DevStore', targetIndex: 4 }, { name: 'Live Chat', targetIndex: 6 }] },
      { name: 'Three.js & R3F', iconKey: 'Three.js', usage: 'Built interactive 3D organisms and living frontends.', projects: [{ name: 'GAGOS (AI-Editor)', targetIndex: 'flagship' }] },
      { name: 'Framer Motion', iconKey: 'Framer Motion', usage: 'Implemented spring physics, staggered entry reveals, and card motion animations.', projects: [{ name: 'Face Emotion Detector', targetIndex: 1 }, { name: 'Live Chat', targetIndex: 6 }] },
      { name: 'Lenis Smooth Scroll', iconKey: 'Lenis', usage: 'Integrated smooth physics-based momentum scrolling across web applications.', projects: [{ name: 'Crypto Tracker', targetIndex: 5 }] },
      { name: 'Magic UI & Tailwind', iconKey: 'Magic UI', usage: 'Designed Bento Grids, particle canvases, and glassmorphic dashboards.', projects: [{ name: 'AI Career Assistant', targetIndex: 0 }] },
      { name: 'TypeScript', iconKey: 'TypeScript', usage: 'Enforced strict data modeling, typing, and validation layers.', projects: [{ name: 'DevStore', targetIndex: 4 }, { name: 'Kanban Board', targetIndex: 7 }] },
    ],
  },
  {
    category: 'Backend & Systems Architecture',
    items: [
      { name: 'Python Async (FastAPI/Flask)', iconKey: 'FastAPI', usage: 'Offloaded ML inferences and built high-performance API gateways.', projects: [{ name: 'GAGOS (AI-Editor)', targetIndex: 'flagship' }, { name: 'ML Student Predictor', targetIndex: 2 }] },
      { name: 'Node.js & Express', iconKey: 'Node.js', usage: 'Built scalable backend event loops, REST endpoints, and decoupled API architectures.', projects: [{ name: 'DevStore', targetIndex: 4 }, { name: 'Kanban Board', targetIndex: 7 }] },
      { name: 'Docker & Sandboxing', iconKey: 'Docker', usage: 'Architected isolated execution sandboxes and staged workspace environments.', projects: [{ name: 'GAGOS (AI-Editor)', targetIndex: 'flagship' }] },
      { name: 'WebSockets & Socket.io', iconKey: 'Socket.io', usage: 'Enabled sub-second bi-directional messaging and event broadcasting.', projects: [{ name: 'Live Chat', targetIndex: 6 }] },
      { name: 'Ollama & Local LLMs', iconKey: 'Ollama', usage: 'Ran local models with Ollama in GAGOS so private data can stay on my machine.', projects: [{ name: 'GAGOS (AI-Editor)', targetIndex: 'flagship' }] },
      { name: 'Frontier Models (Claude, Gemini)', iconKey: 'Gemini AI', usage: 'Called Claude and Gemini APIs for reasoning and text generation in my AI projects.', projects: [{ name: 'AI Career Assistant', targetIndex: 0 }, { name: 'GAGOS (AI-Editor)', targetIndex: 'flagship' }] },
    ],
  },
  {
    category: 'ML, Database & Cloud DevOps',
    items: [
      { name: 'TensorFlow & CNNs', iconKey: 'TensorFlow', usage: 'Trained and deployed deep learning vision models for facial recognition.', projects: [{ name: 'Face Emotion Detector', targetIndex: 1 }] },
      { name: 'Scikit-Learn & XGBoost', iconKey: 'Scikit-learn', usage: 'Engineered predictive pipelines with robust data preprocessing.', projects: [{ name: 'ML Student Predictor', targetIndex: 2 }, { name: 'Sentiment Analysis', targetIndex: 3 }] },
      { name: 'NLP (NLTK/spaCy) & OpenCV', iconKey: 'spaCy', usage: 'Processed textual data and implemented real-time computer vision cascades.', projects: [{ name: 'Sentiment Analysis', targetIndex: 3 }, { name: 'Face Emotion Detector', targetIndex: 1 }] },
      { name: 'MongoDB', iconKey: 'MongoDB', usage: 'Designed NoSQL schemas and complex aggregation pipelines.', projects: [{ name: 'DevStore', targetIndex: 4 }, { name: 'Kanban Board', targetIndex: 7 }] },
      { name: 'Stripe Integration', iconKey: 'Stripe', usage: 'Engineered secure payment gateways and real-time webhook listeners.', projects: [{ name: 'DevStore', targetIndex: 4 }] },
      { name: 'Vercel, Render & Git', iconKey: 'Default', usage: 'Configured automated CI/CD deployment pipelines and repo management.', projects: [{ name: 'All Repos', targetIndex: 'all' }] },
    ],
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

const cardVariants = {
  hidden: (i) => ({ 
    opacity: 0, 
    rotateX: 25,
    y: 80,
    scale: 0.9,
  }),
  visible: { 
    opacity: 1, 
    rotateX: 0,
    y: 0, 
    scale: 1,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } 
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0 }
};

const Skills = () => {
  // State for dynamic skills and mobile tapped skill
  const [skillsList, setSkillsList] = useState(defaultSkillsData);
  const [openSkill, setOpenSkill] = useState(null);

  useEffect(() => {
    sanityClient
      .fetch(`*[_type == "skillCategory"]{category, items}`)
      .then((data) => {
        if (data && data.length > 0) {
          setSkillsList(data);
        }
      })
      .catch((err) => {
        console.debug('Sanity skills fetch fallback:', err.message);
      });
  }, []);

  const handleProjectClick = (e, targetIndex) => {
    e.preventDefault();
    e.stopPropagation(); // Stops the tap from closing the mobile menu
    
    if (targetIndex === 'flagship') {
      const flagshipSection = document.getElementById('flagship');
      if (flagshipSection) {
        flagshipSection.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    if (targetIndex === 'all') {
      const projectsSection = document.getElementById('projects');
      if (projectsSection) {
        projectsSection.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    
    const sliderSection = document.getElementById('projects-slider');
    if (sliderSection) {
      sliderSection.scrollIntoView({ behavior: 'smooth' });
    }

    window.dispatchEvent(new CustomEvent('slide-to-project', { 
      detail: { index: targetIndex } 
    }));
  };

  // NEW: Mobile tap handler
  const handleSkillTap = (id) => {
    setOpenSkill(openSkill === id ? null : id);
  };

  return (
    <section id="skills" className="py-24 bg-transparent transition-colors duration-300 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6">
        
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight drop-shadow-lg text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-blue-400"
          >
            Technical Skills
          </motion.h2>
          <motion.div 
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="h-1 w-24 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto rounded-full shadow-[0_0_15px_rgba(59,130,246,0.5)] origin-center"
          />
        </div>
        
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "0px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
          style={{ perspective: '1200px' }}
        >
          {skillsList.map((skillGroup, index) => (
            <motion.div 
              key={index} 
              variants={cardVariants}
              className="group relative h-full w-full rounded-2xl cursor-default md:cursor-none hover:z-50"
            >
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl opacity-0 group-hover:opacity-30 blur-md transition duration-500 hidden md:block"></div>
              
              <div className="relative flex flex-col h-full bg-[#050b14]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 md:p-8 z-10 transition-transform duration-500 md:group-hover:-translate-y-2 shadow-xl">
                
                <h3 className="text-xl md:text-2xl font-extrabold mb-6 md:mb-8 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-blue-200 drop-shadow-sm border-b border-white/5 pb-4 tracking-wide">
                  {skillGroup.category}
                </h3>
                
                <ul className="flex flex-col gap-5">
                  {skillGroup.items.map((skill, skillIndex) => {
                    const brandColor = techColors[skill.iconKey] || '#3b82f6';
                    const uniqueId = `${index}-${skillIndex}`;
                    const isOpen = openSkill === uniqueId;

                    return (
                    <motion.li 
                      variants={itemVariants}
                      key={skillIndex} 
                      onClick={(e) => {
                        handleSkillTap(uniqueId);
                        // On desktop, if skill has associated projects, scroll to the first one on direct click
                        if (skill.projects && skill.projects.length > 0 && window.innerWidth >= 768) {
                          handleProjectClick(e, skill.projects[0].targetIndex);
                        }
                      }}
                      className="group/item relative flex flex-col md:flex-row md:items-center gap-2 md:gap-4 cursor-pointer hover:z-50"
                    >
                      <div className="flex items-center gap-4">
                        <div 
                          className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300"
                          style={{ 
                            backgroundColor: `${brandColor}15`,
                            border: `1px solid ${brandColor}40`, 
                          }}
                        >
                          {techIcons[skill.iconKey] || techIcons.Default}
                        </div>
                        
                        <span className="font-medium text-gray-300 text-base md:text-lg tracking-wide md:group-hover/item:text-white md:group-hover/item:translate-x-1 transition-all duration-300">
                          {skill.name}
                        </span>
                      </div>

                      {/* --- DESKTOP TOOLTIP --- */}
                      <div className={`
                        hidden md:block absolute top-1/2 -translate-y-1/2 z-[100] w-[360px] py-12 pointer-events-none group-hover/item:pointer-events-auto
                        transition-all duration-300 ease-in-out
                        ${index >= 1 ? 'right-full pr-4' : 'left-full pl-4'}
                      `}>
                        <div className={`relative p-6 rounded-xl bg-[#0a101d]/95 backdrop-blur-2xl border border-gray-700 shadow-[0_20px_50px_rgba(0,0,0,0.9)] 
                          opacity-0 transition-all duration-300 ease-out
                          ${index >= 1 ? 'translate-x-4 group-hover/item:translate-x-0' : '-translate-x-4 group-hover/item:translate-x-0'}
                          group-hover/item:opacity-100
                        `}>
                          <div className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-[#0a101d] border-gray-700 rotate-45 
                            ${index >= 1 ? '-right-1.5 border-t border-r' : '-left-1.5 border-b border-l'}
                          `}></div>
                          
                          <div className="relative z-10">
                            <div className="text-[10px] font-bold text-blue-400 mb-3 uppercase tracking-widest border-b border-gray-700/50 pb-2 flex items-center gap-2">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                              </svg>
                              Technical Application
                            </div>
                            <p className="text-sm text-gray-300 leading-relaxed font-medium mb-5">
                              {skill.usage}
                            </p>
                            
                            <div className="flex flex-wrap gap-2.5">
                              {skill.projects.map((proj, pIndex) => (
                                <button 
                                  key={pIndex} 
                                  onClick={(e) => handleProjectClick(e, proj.targetIndex)}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/10 hover:bg-blue-600 border border-blue-500/30 hover:border-blue-400 text-blue-300 hover:text-white text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all duration-200 shadow-sm md:cursor-none active:scale-95"
                                >
                                  {proj.name}
                                  <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                  </svg>
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* --- MOBILE TOOLTIP --- */}
                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="block md:hidden overflow-hidden"
                          >
                            <div className="mt-3 p-5 rounded-xl bg-[#0a101d]/95 backdrop-blur-2xl border border-gray-700 shadow-[0_20px_50px_rgba(0,0,0,0.9)] relative">
                              <div className="relative z-10">
                                <div className="text-[10px] font-bold text-blue-400 mb-3 uppercase tracking-widest border-b border-gray-700/50 pb-2 flex items-center gap-2">
                                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                  </svg>
                                  Technical Application
                                </div>
                                <p className="text-xs text-gray-300 leading-relaxed font-medium mb-4">
                                  {skill.usage}
                                </p>
                                
                                <div className="flex flex-wrap gap-2.5">
                                  {skill.projects.map((proj, pIndex) => (
                                    <button 
                                      key={pIndex} 
                                      onClick={(e) => handleProjectClick(e, proj.targetIndex)}
                                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/10 hover:bg-blue-600 border border-blue-500/30 hover:border-blue-400 text-blue-300 hover:text-white text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all duration-200 shadow-sm active:scale-95"
                                    >
                                      {proj.name}
                                      <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                      </svg>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                    </motion.li>
                    );
                  })}
                </ul>

              </div>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
};

export default Skills;