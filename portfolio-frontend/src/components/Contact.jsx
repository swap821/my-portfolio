import { useState, useRef } from 'react';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.2 } }
};

const itemVariants = {
  hidden: { opacity: 0, x: -30 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
};

const Contact = () => {
  // NEW: State to track form submission status
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');

    const formData = new FormData(e.target);
    
    // Safely loaded from environment variables
    formData.append("access_key", import.meta.env.VITE_WEB3FORMS_KEY || "e7a2c37e-2d32-421c-aa9e-5974afb1b4bd");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setStatus('success');
        e.target.reset(); // Clear the form
        
        // Reset button back to normal after 3 seconds
        setTimeout(() => setStatus('idle'), 3000);
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="py-24 bg-transparent transition-colors duration-300 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-8 items-center">
          
          {/* --- LEFT SIDE: Typography & Direct Info --- */}
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={containerVariants}
            className="flex flex-col items-start lg:pr-12"
          >
            <motion.h2 
              variants={itemVariants}
              className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight drop-shadow-lg text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-blue-400"
              style={{ clipPath: 'inset(0)' }}
            >
              Let's build something together.
            </motion.h2>
            
            <motion.div 
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="h-1 w-24 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.5)] mb-8 origin-left"
            />
            
            <motion.p 
              variants={itemVariants}
              className="text-gray-400 text-lg leading-relaxed mb-10 max-w-md"
            >
              I am currently looking for internship opportunities! Whether you have a project in mind, a question, or just want to say hi, my inbox is always open.
            </motion.p>

            {/* UPGRADE: Premium Direct Contact Pills (Email & Phone) */}
            <motion.div variants={itemVariants} className="flex flex-col gap-4 w-full">
              <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest pl-1 border-l-2 border-blue-500/50 mb-1">
                Direct Contact
              </span>
              
              {/* Email Pill */}
              <a 
                href="mailto:kumarswapnil82@gmail.com" 
                className="group flex items-center gap-4 px-6 py-4 rounded-2xl bg-[#050b14]/80 backdrop-blur-md border border-gray-800 hover:border-blue-500/50 transition-all duration-300 shadow-lg hover:shadow-[0_0_20px_rgba(59,130,246,0.2)] hover:-translate-y-1 cursor-none w-full max-w-sm"
              >
                <div className="w-10 h-10 shrink-0 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20 group-hover:bg-blue-500/20 group-hover:border-blue-400/50 transition-colors">
                  <svg className="w-5 h-5 text-blue-400 group-hover:text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                </div>
                <div className="overflow-hidden">
                  <div className="text-white font-semibold tracking-wide truncate">kumarswapnil82@gmail.com</div>
                  <div className="text-gray-500 text-xs mt-0.5 group-hover:text-gray-400 transition-colors">Average response time: 24h</div>
                </div>
              </a>

              {/* Phone Pill */}
              <a 
                href="tel:+918092513413" 
                className="group flex items-center gap-4 px-6 py-4 rounded-2xl bg-[#050b14]/80 backdrop-blur-md border border-gray-800 hover:border-emerald-500/50 transition-all duration-300 shadow-lg hover:shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:-translate-y-1 cursor-none w-full max-w-sm"
              >
                <div className="w-10 h-10 shrink-0 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 group-hover:bg-emerald-500/20 group-hover:border-emerald-400/50 transition-colors">
                  <svg className="w-5 h-5 text-emerald-400 group-hover:text-emerald-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                </div>
                <div className="overflow-hidden">
                  <div className="text-white font-semibold tracking-wide truncate">+91 80925 13413</div>
                  <div className="text-gray-500 text-xs mt-0.5 group-hover:text-gray-400 transition-colors">Available for direct calls</div>
                </div>
              </a>

            </motion.div>
          </motion.div>


          {/* --- RIGHT SIDE: The Holographic Form --- */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative group w-full"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const y = e.clientY - rect.top;
              e.currentTarget.style.setProperty('--glow-x', `${x}px`);
              e.currentTarget.style.setProperty('--glow-y', `${y}px`);
            }}
          >
            {/* Cursor-following gradient glow */}
            <div
              className="absolute -inset-1 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
              style={{
                background: 'radial-gradient(400px circle at var(--glow-x, 50%) var(--glow-y, 50%), rgba(59,130,246,0.15), rgba(139,92,246,0.08), transparent 60%)',
              }}
            />

            {/* Form Container */}
            <div className="relative bg-[#050b14]/90 backdrop-blur-2xl border border-gray-800 group-hover:border-gray-700 rounded-[2rem] p-8 md:p-10 shadow-2xl overflow-hidden transition-colors duration-300">
              
              {/* Internal Glare */}
              <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="relative">
                    <label htmlFor="name" className="block text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-2 pl-1">
                      Name
                    </label>
                    {/* NEW: name attribute required by Web3Forms */}
                    <input 
                      type="text" 
                      id="name"
                      name="name"
                      placeholder="John Doe"
                      required
                      className="w-full bg-[#0a101d] border border-gray-700/50 rounded-xl px-5 py-3.5 text-gray-200 placeholder-gray-600 focus:outline-none focus:border-blue-500/80 focus:bg-blue-500/5 focus:shadow-[0_0_15px_rgba(59,130,246,0.15)] transition-all duration-300 cursor-none"
                    />
                  </div>

                  <div className="relative">
                    <label htmlFor="email" className="block text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-2 pl-1">
                      Email
                    </label>
                    {/* NEW: name attribute required by Web3Forms */}
                    <input 
                      type="email" 
                      id="email"
                      name="email"
                      placeholder="john@example.com"
                      required
                      className="w-full bg-[#0a101d] border border-gray-700/50 rounded-xl px-5 py-3.5 text-gray-200 placeholder-gray-600 focus:outline-none focus:border-blue-500/80 focus:bg-blue-500/5 focus:shadow-[0_0_15px_rgba(59,130,246,0.15)] transition-all duration-300 cursor-none"
                    />
                  </div>
                </div>

                <div className="relative mt-2">
                  <label htmlFor="message" className="block text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-2 pl-1">
                    Message
                  </label>
                  {/* NEW: name attribute required by Web3Forms */}
                  <textarea 
                    id="message"
                    name="message"
                    rows="4"
                    placeholder="Hello, I'd like to talk about an opportunity..."
                    required
                    className="w-full bg-[#0a101d] border border-gray-700/50 rounded-xl px-5 py-4 text-gray-200 placeholder-gray-600 focus:outline-none focus:border-blue-500/80 focus:bg-blue-500/5 focus:shadow-[0_0_15px_rgba(59,130,246,0.15)] transition-all duration-300 resize-none cursor-none"
                  ></textarea>
                </div>

                <div className="pt-4">
                  <button 
                    type="submit"
                    disabled={status === 'loading' || status === 'success'}
                    className="group/btn relative w-full flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold text-lg py-4 rounded-xl shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:shadow-[0_0_40px_rgba(37,99,235,0.7)] disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-300 hover:-translate-y-1 overflow-hidden cursor-none"
                  >
                    {/* Sweeping Hover Glare */}
                    <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 ease-in-out"></div>
                    
                    <span className="tracking-wide relative z-10">
                      {status === 'loading' ? 'Sending...' : status === 'success' ? 'Message Sent! ✅' : status === 'error' ? 'Error. Try Again.' : 'Send Message'}
                    </span>
                    
                    {status === 'idle' && (
                      <svg 
                        className="w-5 h-5 relative z-10 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform duration-300" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    )}
                  </button>
                </div>

              </form>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default Contact;