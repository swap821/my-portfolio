import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ----------------------------------------------------------------------
// 🧠 THE ULTIMATE RECRUITER AI BRAIN
// ----------------------------------------------------------------------
const generateLocalResponse = (userInput) => {
  // UPGRADE: Strips ALL punctuation safely so plurals and weird typing don't break it
  const text = userInput.toLowerCase().replace(/[^a-z0-9\s]/g, '');

  const knowledgeBase = [
    // --- 1. THE PROJECTS ---
    {
      keywords: ['gagos', 'agent', 'runtime', 'ai-editor', 'governed', 'flagship'],
      response: "GAGOS is Swapnil's main project since June 2026: a governed AI agent runtime in Python. Models propose actions, a policy gate decides what runs, risky steps wait for human approval, changes run in a sandbox with rollback, and everything is written to a signed audit log. It has around 130K lines of Python and 180K lines of tests."
    },
    {
      id: 'devstore',
      keywords: ['devstore', 'ecommerce', 'e-commerce', 'shop', 'stripe', 'payment'],
      response: "DevStore is his full-stack e-commerce app: product listings, a cart drawer and Stripe checkout, built with React, Node.js and MongoDB.",
      action: { label: "View DevStore", targetIndex: 4 }
    },
    {
      id: 'portal',
      keywords: ['placement', 'portal', 'campus', 'rbac'],
      response: "His Campus Placement Portal uses role-based access control, with an analytics dashboard built on MongoDB aggregation pipelines.",
      action: null
    },
    {
      id: 'chat',
      keywords: ['chat', 'websocket', 'socket', 'socketio', 'real-time', 'live', 'messaging'],
      response: "For real-time systems, Swapnil built a Live Chat Application using WebSockets (Socket.io). It features instant message delivery and highly optimized React render cycles.",
      action: { label: "View Live Chat App", targetIndex: 6 }
    },
    {
      id: 'kanban',
      keywords: ['kanban', 'board', 'task', 'drag', 'drop', 'dnd'],
      response: "He developed a Kanban Board using React DnD for drag-and-drop task tracking, focusing heavily on complex, immutable state matrix management.",
      action: { label: "View Kanban Board", targetIndex: 7 }
    },
    {
      id: 'crypto',
      keywords: ['crypto', 'tracker', 'bitcoin', 'chartjs', 'api', 'coin'],
      response: "His Cryptocurrency Tracker is an API-driven dashboard. He implemented debounced REST API polling to fetch live market data safely and used Chart.js for dynamic visualization.",
      action: { label: "View Crypto Tracker", targetIndex: 5 }
    },

    // --- 2. RECRUITER BEHAVIORAL & BACKGROUND ---
    {
      id: 'about',
      keywords: ['about', 'yourself', 'who', 'background', 'intro', 'pitch', 'bio'],
      response: "Swapnil is a second-year BCA student at Manipal University Jaipur and a full-stack developer. His main project is GAGOS, an AI agent runtime in Python where risky actions need a policy check or a human yes, and he has also shipped several React and Node.js apps."
    },
    {
      id: 'availability',
      // UPGRADE: Added plurals and variations like 'internships'
      keywords: ['available', 'start', 'timeline', 'when', 'intern', 'internship', 'internships', 'opportunities', 'role', 'roles'],
      response: "Swapnil is looking for remote or hybrid software engineering internships and can start soon. The contact section below has the quickest way to reach him."
    },
    {
      id: 'skills',
      keywords: ['skill', 'skills', 'tech', 'stack', 'technologies', 'react', 'node', 'express', 'mongodb', 'mern', 'frontend', 'backend', 'fullstack'],
      response: "He works mostly with React, Node.js, Express and MongoDB on the web side, and Python with FastAPI for GAGOS and his machine learning projects. GAGOS also taught him testing with pytest, CI across Linux, Windows and macOS, and security checks like CodeQL."
    },
    {
      id: 'problem_solving',
      keywords: ['bug', 'bugs', 'debug', 'debugging', 'problem', 'solve', 'error', 'difficult', 'hardest', 'challenge'],
      response: "Swapnil tackles bugs methodically. He relies on Chrome DevTools, React Profiler, and detailed console logging. He enjoys breaking down complex architectural problems into manageable components."
    },
    {
      id: 'teamwork',
      keywords: ['team', 'teamwork', 'collaborate', 'collaboration', 'git', 'github', 'version'],
      response: "He is highly collaborative and uses Git/GitHub for strict version control. He understands the importance of clean commits, branch management, and writing readable, maintainable code for a team."
    },
    {
      id: 'goals',
      keywords: ['goal', 'goals', 'future', 'next', 'learn', 'vision'],
      response: "His near-term goal is a software engineering internship. Longer term he would love to build software for motorsport, since he follows F1, MotoGP and WRC closely."
    },
    {
      id: 'strengths',
      keywords: ['strength', 'strengths', 'best', 'good at', 'value', 'why hire', 'advantage'],
      response: "Swapnil's core strengths are his adaptability and his full-stack vision. Because he understands both database aggregation (MongoDB) and advanced UI rendering (React/Framer Motion), he builds features that are both visually stunning and highly performant."
    },
    {
      id: 'weaknesses',
      keywords: ['weakness', 'weaknesses', 'struggle', 'improve', 'fail', 'failure'],
      response: "As an enthusiastic developer, Swapnil's main challenge used to be wanting to build everything from scratch! However, he has recently focused on learning when to leverage existing tools and libraries to speed up development cycles."
    },
    {
      id: 'location',
      keywords: ['location', 'where', 'remote', 'relocate', 'relocation', 'india', 'based', 'city', 'jamshedpur'],
      response: "Swapnil is based in Jamshedpur, Jharkhand, India. He is fully equipped for remote work and is highly open to discussing relocation for the right opportunity."
    },
    {
      id: 'education',
      keywords: ['education', 'bca', 'degree', 'college', 'university', 'study', 'student'],
      response: "Swapnil is currently a second-year BCA (Bachelor of Computer Applications) student. He constantly pushes his limits by building production-grade full-stack applications alongside his formal studies."
    },
    {
      id: 'hire',
      keywords: ['hire', 'contact', 'email', 'reach', 'resume', 'phone', 'call', 'cv', 'connect'],
      response: "The best way to reach Swapnil is directly at kumarswapnil82@gmail.com or by calling +91 80925 13413. You can also download his resume directly from the Hero section above!"
    },
    {
      id: 'greeting',
      keywords: ['hi', 'hello', 'hey', 'greetings', 'morning', 'afternoon', 'evening', 'sup'],
      response: "Hello! Ask me about Swapnil's skills, his GAGOS project, any of his apps, or whether he is open to internships."
    }
  ];

  let matchedIntents = [];

  knowledgeBase.forEach(entry => {
    let score = 0;
    entry.keywords.forEach(keyword => {
      // Regex \b checks for exact words, so 'internships' now strictly matches because it's in the array!
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      if (regex.test(text)) {
        score++;
      }
    });

    if (score > 0) {
      matchedIntents.push({ score, response: entry.response, action: entry.action || null });
    }
  });

  if (matchedIntents.length > 0) {
    matchedIntents.sort((a, b) => b.score - a.score);
    
    let combinedText = matchedIntents[0].response;
    
    // Multi-intent magic
    if (matchedIntents.length > 1 && matchedIntents[0].score >= 1 && matchedIntents[1].score >= 1) {
      combinedText += "\n\nAdditionally, " + matchedIntents[1].response.charAt(0).toLowerCase() + matchedIntents[1].response.slice(1);
    }
    
    return { text: combinedText, action: matchedIntents[0].action || null };
  }

  // Dynamic Fallbacks
  const fallbacks = [
    "That's an interesting question! I am tuned to answer recruiter questions about Swapnil's background, his MERN stack skills, and his 5 main portfolio projects. Try asking about one of those!",
    "I'm still learning! My knowledge is currently focused on Swapnil's web development projects, tech stack, and internship availability. How can I help with those?",
    "Great question! While I don't have the answer to that just yet, I'd love to tell you about Swapnil's real-time Live Chat app or his E-commerce platform. Which sounds better?"
  ];
  
  return { text: fallbacks[Math.floor(Math.random() * fallbacks.length)], action: null };
};
// ----------------------------------------------------------------------


const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Hi! I'm Swapnil's Digital Twin. Ask me about his projects, technical skills, or why you should hire him!" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const suggestions = ["Are you looking for internships?", "What is your tech stack?", "What is GAGOS?"];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleProjectRedirect = (targetIndex) => {
    setIsOpen(false);
    setTimeout(() => {
      const sliderSection = document.getElementById('projects-slider');
      if (sliderSection) {
        sliderSection.scrollIntoView({ behavior: 'smooth' });
      }
      window.dispatchEvent(new CustomEvent('slide-to-project', { 
        detail: { index: targetIndex } 
      }));
    }, 300); 
  };

  const processMessage = (userText) => {
    if (!userText.trim() || isTyping) return;

    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateLocalResponse(userText); 
      setMessages(prev => [...prev, { role: 'assistant', text: reply.text, action: reply.action }]);
      setIsTyping(false);
    }, 1200);
  };

  const handleSend = (e) => {
    e.preventDefault();
    processMessage(input);
  };

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[999] flex items-center gap-2 p-3 sm:px-5 sm:py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:shadow-[0_0_30px_rgba(37,99,235,0.7)] transition-all border border-blue-400/50 cursor-none"
            aria-label="Open AI Chatbot"
          >
            <svg className="w-5 h-5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span className="hidden sm:inline">Ask AI</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[1000] w-[calc(100vw-2rem)] sm:w-[400px] h-[600px] max-h-[85vh] bg-[#0a101d]/95 backdrop-blur-3xl border border-gray-700/80 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 bg-[#050b14] border-b border-gray-800">
              <div className="flex items-center gap-3">
                <div className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
                </div>
                <h3 className="text-white font-bold tracking-wide">Swapnil's AI</h3>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white transition-colors cursor-none p-1"
                aria-label="Close chat"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
              {messages.map((msg, index) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={index} 
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] flex flex-col gap-2`}>
                    <div className={`px-4 py-3 rounded-2xl text-[13px] sm:text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-tr-none shadow-md' 
                        : 'bg-gray-800/80 text-gray-200 border border-gray-700 rounded-tl-none shadow-sm'
                    }`}>
                      {msg.text}
                    </div>
                    
                    {msg.action && (
                      <button
                        onClick={() => handleProjectRedirect(msg.action.targetIndex)}
                        className="self-start flex items-center gap-2 mt-1 px-4 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-none active:scale-95"
                      >
                        {msg.action.label}
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
              
              {isTyping && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="bg-gray-800/80 border border-gray-700 px-4 py-3 rounded-2xl rounded-tl-none flex gap-1.5 shadow-sm">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></span>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="bg-[#050b14] border-t border-gray-800 flex flex-col">
              <div className="flex gap-2 px-4 pt-3 pb-1 overflow-x-auto custom-scrollbar">
                {suggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      processMessage(suggestion);
                      inputRef.current?.focus(); 
                    }}
                    disabled={isTyping}
                    className="whitespace-nowrap px-3 py-1.5 text-[11px] font-medium text-blue-300 bg-blue-500/10 border border-blue-500/30 rounded-full hover:bg-blue-500/20 transition-colors cursor-none disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSend} className="flex gap-2 p-4 pt-3">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything..."
                  className="flex-1 bg-[#0a101d] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all cursor-none"
                />
                <button 
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 disabled:text-gray-600 text-white rounded-xl transition-colors cursor-none flex items-center justify-center"
                  aria-label="Send message"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { height: 4px; width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #374151; border-radius: 10px; }
      `}</style>
    </>
  );
};

export default Chatbot;