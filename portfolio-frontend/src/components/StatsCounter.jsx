import { useRef, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';

const stats = [
  { value: 9,    suffix: '',  label: 'Projects Built',     icon: '🚀' },
  { value: 16,   suffix: '+', label: 'Technologies Used',  icon: '⚡' },
  { value: 2,    suffix: '+', label: 'Years of Coding',    icon: '📅' },
  { value: 3000, suffix: '+', label: 'GitHub Contributions (2026)', icon: '💻' },
];

function AnimatedNumber({ value, suffix, inView }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;

    let start = 0;
    const duration = 2000; // 2 seconds
    const stepTime = 16;
    const totalSteps = duration / stepTime;
    const increment = value / totalSteps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [inView, value]);

  return (
    <span className="tabular-nums">
      {count.toLocaleString()}{suffix}
    </span>
  );
}

export default function StatsCounter() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section ref={ref} className="relative py-20 overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[200px] bg-blue-500/5 blur-[100px] rounded-full" />
      </div>

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4">
          {stats.map((stat, i) => {
            // Each stat enters from a different direction
            const directions = [
              { x: -60, y: 0 },   // left
              { x: 0, y: 60 },    // bottom
              { x: 0, y: -60 },   // top
              { x: 60, y: 0 },    // right
            ];
            const dir = directions[i];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: dir.x, y: dir.y, scale: 0.8 }}
                animate={inView ? { opacity: 1, x: 0, y: 0, scale: 1 } : {}}
                transition={{ duration: 0.7, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center text-center group"
              >
                {/* Icon with scale bounce */}
                <motion.span 
                  className="text-2xl mb-3"
                  initial={{ scale: 0 }}
                  animate={inView ? { scale: 1 } : {}}
                  transition={{ delay: i * 0.12 + 0.3, type: 'spring', stiffness: 200, damping: 12 }}
                >
                  {stat.icon}
                </motion.span>

                {/* Number */}
                <div className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 mb-2 leading-none">
                  <AnimatedNumber value={stat.value} suffix={stat.suffix} inView={inView} />
                </div>

                {/* Label */}
                <span className="text-xs md:text-sm font-semibold text-gray-500 uppercase tracking-widest">
                  {stat.label}
                </span>

                {/* Animated underline that draws on scroll */}
                <motion.div 
                  initial={{ scaleX: 0 }}
                  animate={inView ? { scaleX: 1 } : {}}
                  transition={{ delay: i * 0.12 + 0.5, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-3 w-8 h-[2px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent rounded-full origin-center" 
                />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
