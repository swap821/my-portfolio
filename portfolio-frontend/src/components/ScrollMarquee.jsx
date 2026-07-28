import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform, useMotionValue, useVelocity, useAnimationFrame } from 'framer-motion';

export default function ScrollMarquee({ text, baseVelocity = 0.5 }) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 5], {
    clamp: false
  });

  const directionFactor = useRef(1);

  useAnimationFrame((t, delta) => {
    let moveBy = directionFactor.current * baseVelocity * (delta / 1000);

    // Reverse direction based on velocity sign
    if (velocityFactor.get() < 0) {
      directionFactor.current = -1;
    } else if (velocityFactor.get() > 0) {
      directionFactor.current = 1;
    }

    moveBy += directionFactor.current * moveBy * velocityFactor.get();

    // Loop the marquee seamlessly. Assuming 4 identical children,
    // wrapping at -25% gives an infinite illusion.
    const currentX = baseX.get() + moveBy;
    if (currentX <= -25) {
      baseX.set(0);
    } else if (currentX >= 0) {
      baseX.set(-25);
    } else {
      baseX.set(currentX);
    }
  });

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none flex flex-col justify-center overflow-hidden opacity-[0.01]">
      <motion.div
        className="flex flex-nowrap font-display font-black text-[15vw] uppercase text-white tracking-tighter"
        style={{ x: useTransform(baseX, (v) => `${v}%`) }}
      >
        {/* We repeat the text to ensure continuous flow */}
        <span className="block pr-[4vw] whitespace-nowrap">{text}</span>
        <span className="block pr-[4vw] whitespace-nowrap">{text}</span>
        <span className="block pr-[4vw] whitespace-nowrap">{text}</span>
        <span className="block pr-[4vw] whitespace-nowrap">{text}</span>
        <span className="block pr-[4vw] whitespace-nowrap">{text}</span>
        <span className="block pr-[4vw] whitespace-nowrap">{text}</span>
        <span className="block pr-[4vw] whitespace-nowrap">{text}</span>
        <span className="block pr-[4vw] whitespace-nowrap">{text}</span>
      </motion.div>
    </div>
  );
}
