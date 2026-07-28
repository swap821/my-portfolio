import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

export default function SectionDivider({ variant = 'line' }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.9', 'start 0.5']
  });

  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0, 0.5, 1]);

  if (variant === 'dots') {
    return (
      <div ref={ref} className="flex items-center justify-center gap-3 py-8">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            initial={{ scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
          />
        ))}
      </div>
    );
  }

  return (
    <div ref={ref} className="flex items-center justify-center py-10 px-6">
      <motion.div
        style={{ scaleX, opacity, transformOrigin: 'center' }}
        className="w-full max-w-md h-[1px] bg-gradient-to-r from-transparent via-blue-500/40 to-transparent"
      />
    </div>
  );
}
