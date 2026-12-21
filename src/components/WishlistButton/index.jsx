import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HeartIcon } from '../Icons';
import './WishlistButton.css';

const TWITTER_PARTICLES = [
  { id: 'p1', angle: 0, colorA: '#f91880', colorB: '#a855f7' },
  { id: 'p2', angle: 51, colorA: '#0ea5e9', colorB: '#f91880' },
  { id: 'p3', angle: 103, colorA: '#10b981', colorB: '#f59e0b' },
  { id: 'p4', angle: 154, colorA: '#a855f7', colorB: '#0ea5e9' },
  { id: 'p5', angle: 206, colorA: '#f91880', colorB: '#10b981' },
  { id: 'p6', angle: 257, colorA: '#f59e0b', colorB: '#f91880' },
  { id: 'p7', angle: 309, colorA: '#0ea5e9', colorB: '#a855f7' },
].map((item) => {
  const rad = (item.angle * Math.PI) / 180;
  const radOffset = ((item.angle + 16) * Math.PI) / 180;
  return {
    ...item,
    x1: Math.cos(rad) * 24,
    y1: Math.sin(rad) * 24,
    x2: Math.cos(radOffset) * 19,
    y2: Math.sin(radOffset) * 19,
  };
});

/**
 * Twitter/X-style wishlist heart button with radial ring, 360° sparkle burst, and heart blink/pop.
 */
export default function WishlistButton({
  isWishlisted,
  onToggle,
  ariaLabel,
  className = '',
  size = 17,
}) {
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    if (burstKey === 0) return undefined;
    const timer = window.setTimeout(() => setBurstKey(0), 650);
    return () => window.clearTimeout(timer);
  }, [burstKey]);

  const handleClick = () => {
    if (!isWishlisted) {
      setBurstKey((prev) => prev + 1);
    }
    onToggle();
  };

  return (
    <motion.button
      type="button"
      className={`nova-wishlist-anim-btn ${className} ${isWishlisted ? 'is-wishlisted' : ''}`.trim()}
      aria-pressed={isWishlisted}
      aria-label={ariaLabel}
      onClick={handleClick}
      whileTap={{ scale: 0.85 }}
    >
      <AnimatePresence>
        {burstKey > 0 && (
          <motion.span
            key={`x-ring-${burstKey}`}
            className="nova-x-ring"
            initial={{ scale: 0.25, opacity: 0.95, borderWidth: '6px' }}
            animate={{ scale: 1.65, opacity: 0, borderWidth: '1px' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36, ease: 'easeOut' }}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {burstKey > 0 &&
          TWITTER_PARTICLES.map((p) => (
            <span key={`${burstKey}-${p.id}`} className="nova-x-particle-group" aria-hidden="true">
              <motion.span
                className="nova-x-dot"
                style={{ backgroundColor: p.colorA }}
                initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
                animate={{
                  x: p.x1,
                  y: p.y1,
                  scale: [0.4, 1.15, 0.2],
                  opacity: [0, 1, 0.35, 1, 0],
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.52, delay: 0.08, ease: 'easeOut' }}
              />
              <motion.span
                className="nova-x-dot nova-x-dot-sm"
                style={{ backgroundColor: p.colorB }}
                initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
                animate={{
                  x: p.x2,
                  y: p.y2,
                  scale: [0.3, 1, 0.15],
                  opacity: [0, 1, 0.4, 1, 0],
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.48, delay: 0.12, ease: 'easeOut' }}
              />
            </span>
          ))}
      </AnimatePresence>

      <motion.span
        key={isWishlisted ? 'liked' : 'unliked'}
        className="nova-wishlist-icon-wrap"
        initial={isWishlisted ? { scale: 0, opacity: 0.4 } : false}
        animate={
          isWishlisted
            ? {
                scale: [0, 1.38, 0.9, 1.12, 1],
                opacity: [0.4, 1, 0.65, 1],
              }
            : { scale: 1, opacity: 1 }
        }
        transition={{ duration: 0.42, ease: 'easeOut' }}
      >
        <HeartIcon size={size} filled={isWishlisted} />
      </motion.span>
    </motion.button>
  );
}
