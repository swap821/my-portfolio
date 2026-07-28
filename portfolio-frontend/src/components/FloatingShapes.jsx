import { motion, useScroll, useTransform } from 'framer-motion';

export default function FloatingShapes() {
  const { scrollYProgress } = useScroll();

  // Map scroll progress to aggressive Y translations
  const y1 = useTransform(scrollYProgress, [0, 1], ['0%', '-400%']);
  const y2 = useTransform(scrollYProgress, [0, 1], ['0%', '300%']);
  const y3 = useTransform(scrollYProgress, [0, 1], ['100%', '-200%']);
  const x3 = useTransform(scrollYProgress, [0, 1], ['-50%', '50%']);

  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
      {/* Giant Blue Glow */}
      <motion.div
        style={{ y: y1 }}
        className="absolute top-[10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-blue-600/5 blur-[100px] mix-blend-screen"
      />
      {/* Deep Purple Orb */}
      <motion.div
        style={{ y: y2 }}
        className="absolute top-[40%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-purple-600/5 blur-[90px] mix-blend-screen"
      />
      {/* Cyan Accent crossing the screen */}
      <motion.div
        style={{ y: y3, x: x3 }}
        className="absolute top-[80%] left-[30%] w-[35vw] h-[35vw] rounded-full bg-cyan-500/5 blur-[80px] mix-blend-screen"
      />
    </div>
  );
}
