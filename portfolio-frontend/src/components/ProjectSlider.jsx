import { useRef, useEffect, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Pagination, Navigation, Autoplay } from 'swiper/modules';
import { motion } from 'framer-motion';
import { sanityClient } from '../sanityClient';

import { techIcons, techColors } from './techData';

import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

const defaultProjects = [
  { 
    title: "AI Career Assistant", 
    desc: "An AI-powered resume and career optimization platform featuring Magic UI Bento Grids and interactive skill modeling.",
    spotlights: [
      "Magic UI Bento Grid and cyber particle aesthetics",
      "Asynchronous resume processing and job matching algorithms"
    ],
    tech: [
      { name: "React", percent: 45.0, usage: "Frontend SPA interface" },
      { name: "Magic UI", percent: 25.0, usage: "Bento Grid & Particle components" },
      { name: "Python", percent: 20.0, usage: "Backend parsing pipeline" },
      { name: "FastAPI", percent: 10.0, usage: "Async REST API endpoints" }
    ],
    github: "https://github.com/swap821/ai-career-assistant",
    demo: "https://ai-career-assistant.vercel.app",
    image: "/projects/placement.png" 
  },
  { 
    title: "Face Emotion Detector", 
    desc: "Real-time facial expression and emotion recognition app powered by Deep Learning CNNs and non-blocking threads.",
    spotlights: [
      "Offloaded TensorFlow CNN inference to ThreadPoolExecutor",
      "Framer Motion spring physics for dynamic face tracking"
    ],
    tech: [
      { name: "Python", percent: 40.0, usage: "Deep Learning CNN pipeline" },
      { name: "TensorFlow", percent: 25.0, usage: "Emotion classification model" },
      { name: "React", percent: 20.0, usage: "Live camera stream & HUD" },
      { name: "Framer Motion", percent: 15.0, usage: "Spring physics motion effects" }
    ],
    github: "https://github.com/swap821/face-emotion-detector",
    demo: "https://face-emotion-detector.vercel.app",
    image: "/projects/chat.png" 
  },
  { 
    title: "ML Student Predictor", 
    desc: "Predictive analytics engine estimating academic performance using Scikit-Learn with async offloading.",
    spotlights: [
      "Non-blocking asyncio.to_thread inference execution",
      "Magic UI NumberTicker for dynamic score counter reveals"
    ],
    tech: [
      { name: "Python", percent: 40.0, usage: "Scikit-Learn ML pipeline" },
      { name: "FastAPI", percent: 30.0, usage: "Async Web API framework" },
      { name: "React", percent: 20.0, usage: "Interactive input dashboard" },
      { name: "Framer Motion", percent: 10.0, usage: "Animated ticker displays" }
    ],
    github: "https://github.com/swap821/ml-student-predictor",
    demo: "https://ml-student-predictor.vercel.app",
    image: "/projects/kanban.png" 
  },
  { 
    title: "Sentiment Analysis App", 
    desc: "High-throughput NLP text and CSV batch analyzer with real-time sentiment scoring and animated visual cards.",
    spotlights: [
      "Optimized CSV batch processing event loop",
      "Framer Motion scale and reveal result pop-ins"
    ],
    tech: [
      { name: "Python", percent: 45.0, usage: "NLP & Scikit-Learn pipeline" },
      { name: "Flask", percent: 25.0, usage: "Backend REST endpoints" },
      { name: "React", percent: 20.0, usage: "Frontend analysis interface" },
      { name: "Framer Motion", percent: 10.0, usage: "Result reveal animations" }
    ],
    github: "https://github.com/swap821/sentiment-analysis-app",
    demo: "https://sentiment-analysis-app.vercel.app",
    image: "/projects/crypto.png" 
  },
  { 
    title: "DevStore E-Commerce", 
    desc: "Full-stack e-commerce platform with real-time Stripe webhooks and smooth animated cart drawer transitions.",
    spotlights: [
      "Engineered real-time Stripe webhook sync",
      "Framer Motion spring physics for cart drawer"
    ],
    tech: [
      { name: "TypeScript", percent: 55.0, usage: "Typed frontend & backend logic" },
      { name: "React", percent: 25.0, usage: "Storefront UI & state" },
      { name: "Node.js", percent: 12.0, usage: "Express API server" },
      { name: "Stripe", percent: 8.0, usage: "Payment gateway integration" }
    ],
    github: "https://github.com/swap821/mini-ecommerce",
    demo: "https://mini-ecommerce-six-gold.vercel.app",
    image: "/projects/ecommerce.png" 
  },
  { 
    title: "Crypto Tracker", 
    desc: "API-driven financial dashboard featuring Lenis smooth scrolling and resilient mock fallback mechanisms.",
    spotlights: [
      "Integrated Lenis smooth scroll engine",
      "Resilient CoinGecko API rate-limit fallbacks"
    ],
    tech: [
      { name: "JavaScript", percent: 50.0, usage: "Chart rendering & API logic" },
      { name: "React", percent: 30.0, usage: "Dashboard component matrix" },
      { name: "Lenis", percent: 10.0, usage: "Physics-based scroll engine" },
      { name: "Tailwind", percent: 10.0, usage: "Glassmorphic styling" }
    ],
    github: "https://github.com/swap821/crypto-tracker",
    demo: "https://crypto-tracker-five-eosin.vercel.app",
    image: "/projects/crypto.png" 
  },
  { 
    title: "Live Chat App", 
    desc: "Real-time WebSocket chat room with instant message delivery and Framer Motion spring pop-in bubbles.",
    spotlights: [
      "Sub-second WebSocket message broadcasting",
      "Framer Motion spring physics for incoming chat bubbles"
    ],
    tech: [
      { name: "JavaScript", percent: 45.0, usage: "WebSocket event loop" },
      { name: "React", percent: 30.0, usage: "Real-time chat client" },
      { name: "Socket.io", percent: 15.0, usage: "Bi-directional transport" },
      { name: "Framer Motion", percent: 10.0, usage: "Bubble pop-in animations" }
    ],
    github: "https://github.com/swap821/live-chat-app",
    demo: "https://live-chat-app-five-amber.vercel.app",
    image: "/projects/chat.png" 
  },
  { 
    title: "Kanban Board", 
    desc: "Productivity board with glassmorphic columns, drag-and-drop state matrix, and decoupled Render API resilience.",
    spotlights: [
      "Decoupled backend database connection strategy",
      "Framer Motion staggered column reveals"
    ],
    tech: [
      { name: "TypeScript", percent: 50.0, usage: "Strict board state matrix" },
      { name: "React", percent: 30.0, usage: "Drag-and-drop interface" },
      { name: "Node.js", percent: 10.0, usage: "Express REST backend" },
      { name: "MongoDB", percent: 10.0, usage: "NoSQL document store" }
    ],
    github: "https://github.com/swap821/kanban-project",
    demo: "https://kanban-project-gamma-roan.vercel.app",
    image: "/projects/kanban.png" 
  }
];

const TechPill = ({ t, hoverTheme = false }) => (
  <div className="relative group/pill z-50">
    <span className={`px-2.5 py-1.5 md:px-3 text-[10px] md:text-[11px] font-bold tracking-wide rounded-full border transition-all duration-300 inline-flex items-center gap-1.5 shadow-md ${
      hoverTheme 
        ? "bg-black/90 text-white border-gray-600 lg:hover:border-blue-400 lg:hover:-translate-y-1" 
        : "bg-[#1e293b] text-gray-300 border-gray-700 lg:hover:border-gray-500"
    }`}>
      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: techColors[t.name] || techColors.Default }}></span>
      {techIcons[t.name] || techIcons.Default}
      <span className="whitespace-nowrap">{t.name}</span>
      <span className="text-gray-400 font-medium ml-0.5">{t.percent}%</span>
    </span>
    
    {/* UPGRADE: Tooltips are disabled on mobile (hidden lg:block) so they don't get stuck on screen */}
    <div className={`hidden lg:block absolute left-1/2 -translate-x-1/2 w-48 p-3 bg-[#0f172a] rounded-xl opacity-0 pointer-events-none transition-all duration-300 shadow-[0_10px_30px_rgba(0,0,0,0.8)] border border-gray-700 z-[999] ${
      hoverTheme ? "top-full mt-2 lg:group-hover/pill:opacity-100 lg:group-hover/pill:translate-y-1" : "bottom-full mb-2 lg:group-hover/pill:opacity-100 lg:group-hover/pill:-translate-y-1"
    }`}>
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="text-blue-500 text-xs">⚡</span>
        <span className="text-[9px] font-extrabold text-blue-500 tracking-widest uppercase">Usage</span>
      </div>
      <p className="text-xs text-gray-300 leading-snug">{t.usage}</p>
    </div>
  </div>
);

const ProjectSlider = () => {
  const swiperRef = useRef(null);
  const [projectsList, setProjectsList] = useState(defaultProjects);

  useEffect(() => {
    sanityClient
      .fetch(`*[_type == "project"]{title, desc, spotlights, tech, github, demo, "image": image.asset->url}`)
      .then((data) => {
        if (data && data.length > 0) {
          setProjectsList(data);
        }
      })
      .catch((err) => {
        // Quiet fallback to default hardcoded rich project list
        console.debug('Sanity fetch fallback:', err.message);
      });
  }, []);

  useEffect(() => {
    const handleSlideToProject = (event) => {
      if (swiperRef.current) {
        const targetIndex = event.detail.index;
        swiperRef.current.slideToLoop(targetIndex, 800);
      }
    };

    window.addEventListener('slide-to-project', handleSlideToProject);
    return () => window.removeEventListener('slide-to-project', handleSlideToProject);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true, margin: "-50px" }}
      id="projects-slider" 
      className="w-full relative mx-auto overflow-visible flex flex-col items-center select-none py-10 scroll-mt-20"
    >
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none z-0"></div>

      <div className="w-full max-w-[1400px] relative z-10">
        <Swiper
          effect={'coverflow'}
          grabCursor={true}
          centeredSlides={true}
          slidesPerView={'auto'} 
          loop={true}
          autoplay={{ delay: 4000, disableOnInteraction: false, pauseOnMouseEnter: true }}
          speed={800} 
          slideToClickedSlide={true} 
          coverflowEffect={{ rotate: 15, stretch: 0, depth: 300, modifier: 1, slideShadows: false }}
          modules={[EffectCoverflow, Pagination, Navigation, Autoplay]}
          onBeforeInit={(swiper) => { swiperRef.current = swiper; }}
          className="mySwiper !pb-24" 
        >
          {projectsList.map((proj, idx) => (
            <SwiperSlide key={idx} className="!w-[320px] sm:!w-[400px] lg:!w-[440px]">
              {({ isActive }) => (
                <div className="relative group">
                  
                  <div className={`absolute -bottom-10 left-10 right-10 h-10 bg-blue-500/40 blur-2xl transition-opacity duration-700 ${isActive ? 'opacity-100' : 'opacity-0'}`}></div>

                  {/* UPGRADE: Card is taller on mobile (h-[540px]) to fit buttons natively */}
                  <div className={`relative bg-[#0b1120] rounded-3xl h-[540px] lg:h-[490px] flex flex-col transition-all duration-700 ease-out will-change-transform ${
                    isActive ? 'scale-100 cursor-auto' : 'opacity-50 scale-90 cursor-pointer hover:opacity-80' 
                  }`}>
                    
                    {isActive && (
                      <div className="absolute inset-[-2px] rounded-[26px] overflow-hidden pointer-events-none z-0">
                        <div className="absolute inset-[-100%] animate-[spin_8s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,transparent_0%,rgba(59,130,246,0.5)_50%,transparent_100%)] opacity-100 transition-opacity duration-500" />
                      </div>
                    )}
                    
                    <div className="absolute inset-[1px] bg-[#0b1120] rounded-3xl pointer-events-none z-0 border border-gray-800" />

                    <div className="absolute inset-[1px] z-10 overflow-hidden rounded-3xl pointer-events-none">
                      <div className="absolute -top-6 -right-2 text-[12rem] font-black text-white/[0.02] select-none transition-transform duration-700 lg:group-hover:scale-105">
                        0{idx + 1}
                      </div>
                      {isActive && (
                        <>
                          {/* UPGRADE: On mobile, background image stays at 15% opacity so it looks premium without needing hover */}
                          <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 scale-100 lg:group-hover:scale-110 opacity-15 lg:opacity-0 lg:group-hover:opacity-100" style={{ backgroundImage: `url(${proj.image})` }}></div>
                          <div className="absolute inset-0 bg-gradient-to-t from-[#050b14] via-[#050b14]/90 to-[#050b14]/60 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-500"></div>
                        </>
                      )}
                    </div>

                    <div className="absolute inset-[1px] z-20 flex flex-col pointer-events-none">
                      
                      {/* --- FRONT VIEW --- */}
                      <div className={`absolute inset-0 flex flex-col h-full p-6 transition-opacity duration-500 pointer-events-auto ${isActive ? 'lg:group-hover:opacity-0 lg:group-hover:pointer-events-none' : ''}`}>
                        <h3 className="text-2xl md:text-3xl font-extrabold text-white mb-2 tracking-wide pr-10">{proj.title}</h3>
                        <p className="text-gray-400 text-xs md:text-sm leading-relaxed mb-4 md:mb-6">{proj.desc}</p>

                        <div className="relative z-10 mb-4 md:mb-6 bg-[#0f172a]/80 border border-gray-700/50 rounded-2xl p-4 flex-grow shadow-inner flex flex-col justify-center">
                          <h4 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></span>
                            Engineering Spotlight
                          </h4>
                          <ul className="space-y-3">
                            {proj.spotlights.map((spot, i) => (
                              <li key={i} className="flex items-start gap-2 text-[11px] md:text-[12px] text-gray-300">
                                <svg className="w-4 h-4 text-blue-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                <span className="leading-snug">{spot}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* UPGRADE: MOBILE ONLY ACTION BUTTONS - Instantly clickable on phones! */}
                        {isActive && (
                          <div className="flex gap-3 mb-5 lg:hidden z-30 relative">
                            <a href={proj.github} target="_blank" rel="noreferrer" className="flex-1 py-3 bg-black/60 border border-gray-600 text-white text-xs font-semibold rounded-xl text-center shadow-lg active:scale-95 transition-all">
                              GitHub
                            </a>
                            <a href={proj.demo} target="_blank" rel="noreferrer" className="flex-1 py-3 bg-blue-600 text-white text-xs font-bold rounded-xl text-center shadow-[0_0_15px_rgba(37,99,235,0.5)] active:scale-95 transition-all">
                              Live Demo
                            </a>
                          </div>
                        )}

                        <div className="mt-auto pt-4 border-t border-gray-800/80">
                          <div className="flex h-1.5 w-full rounded-full overflow-hidden mb-3 bg-gray-800">
                            {proj.tech.map((t, i) => (
                              <div key={i} style={{ width: `${t.percent}%`, backgroundColor: techColors[t.name] || techColors.Default }} />
                            ))}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {proj.tech.map((t, i) => <TechPill key={i} t={t} />)}
                          </div>
                        </div>
                      </div>

                      {/* --- DESKTOP HOVER VIEW (Hidden entirely on mobile screens) --- */}
                      {isActive && (
                        <div className="hidden lg:flex absolute inset-0 flex-col h-full justify-between p-6 opacity-0 group-hover:opacity-100 transition-all duration-500 group-hover:pointer-events-auto z-30">
                          
                          <div>
                            <div className="flex h-1.5 w-full rounded-full overflow-hidden mb-3 bg-gray-800 shadow-xl -translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                              {proj.tech.map((t, i) => (
                                <div key={i} style={{ width: `${t.percent}%`, backgroundColor: techColors[t.name] || techColors.Default }} />
                              ))}
                            </div>
                            <div className="flex flex-wrap justify-center gap-2 -translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                              {proj.tech.map((t, i) => <TechPill key={`hover-${i}`} t={t} hoverTheme={true} />)}
                            </div>
                          </div>

                          <div className="flex flex-col items-center justify-center translate-y-2 group-hover:translate-y-0 transition-transform duration-500 mb-6">
                            <h3 className="text-3xl font-extrabold text-white mb-6 text-center drop-shadow-[0_4px_10px_rgba(0,0,0,1)]">{proj.title}</h3>
                            <div className="flex gap-4">
                              <a href={proj.github} target="_blank" rel="noreferrer" className="px-5 py-2.5 bg-black/60 border border-gray-400 hover:border-white text-white text-sm font-semibold rounded-full transition-all hover:bg-white/20 shadow-xl cursor-none">
                                GitHub Repo
                              </a>
                              <a href={proj.demo} target="_blank" rel="noreferrer" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-full shadow-[0_0_20px_rgba(37,99,235,0.8)] transition-all hover:scale-105 cursor-none">
                                Live Demo
                              </a>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              )}
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
      
      <style>{`.swiper { overflow: visible !important; }`}</style>
    </motion.div>
  );
};

export default ProjectSlider;