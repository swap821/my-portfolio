import { motion, useScroll, useVelocity, useSpring, useTransform } from 'framer-motion';

export default function ScrollWrapper({ children }) {
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400
  });

  // Map velocity to a slight skew. Max skew is 3 degrees to avoid text distortion.
  // When scrolling down (positive velocity), it skews slightly negative.
  // When scrolling up (negative velocity), it skews slightly positive.
  const skewY = useTransform(smoothVelocity, [-1500, 0, 1500], [2, 0, -2]);

  return (
    <motion.div style={{ skewY }} className="origin-center will-change-transform">
      {children}
    </motion.div>
  );
}
