import { motion, useReducedMotion } from 'framer-motion';

/**
 * Reusable mount animation wrapper for page-level content.
 * Runs a subtle fade + small upward reveal once on mount and respects prefers-reduced-motion.
 */
export default function PageMountMotion({ children, className = '' }) {
  const prefersReducedMotion = useReducedMotion();

  const initial = prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 };
  const animate = prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 };
  const transition = prefersReducedMotion
    ? { duration: 0.12 }
    : { duration: 0.45, ease: 'easeOut' };

  return (
    <motion.div
      className={className}
      initial={initial}
      animate={animate}
      transition={transition}
    >
      {children}
    </motion.div>
  );
}
