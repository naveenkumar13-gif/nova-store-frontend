import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { HERO_SLIDES } from '../../../../config/heroSlides';
import { ArrowRightIcon } from '../../../../components/Icons';
import './HeroBanner.css';

const AUTOPLAY_INTERVAL_MS = 3000;
const TRANSITION_DURATION = 0.4;

/**
 * Two-column pale-blue hero banner with auto-looping 3-slide carousel,
 * seamless blended electronics artwork, and centered bottom navigation dots.
 */
export default function HeroBanner() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const currentSlide = HERO_SLIDES[activeIndex];

  useEffect(() => {
    if (isPaused || prefersReducedMotion) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion]);

  const handleDotKeyDown = (event, index) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setActiveIndex((index + 1) % HERO_SLIDES.length);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setActiveIndex((index - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
    }
  };

  return (
    <section
      className="nova-hero-banner"
      aria-labelledby="hero-heading"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <div className="nova-hero-grid">
        <div className="nova-hero-copy">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: TRANSITION_DURATION, ease: 'easeOut' }}
            >
              <h1 id="hero-heading" className="nova-hero-title mb-3">
                {currentSlide.titleLines[0]}
                <br />
                {currentSlide.titleLines[1]}
              </h1>
              <p className="nova-hero-desc mb-4">
                {currentSlide.descriptionLines[0]}
                <br />
                {currentSlide.descriptionLines[1]}
              </p>
              <Link to={currentSlide.ctaTo} className="btn nova-hero-cta">
                <span>{currentSlide.ctaLabel}</span>
                <ArrowRightIcon size={17} />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="nova-hero-media">
          <AnimatePresence mode="wait">
            <motion.img
              key={currentSlide.id}
              src={currentSlide.image}
              alt={currentSlide.imageAlt}
              className="nova-hero-img"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 1.01 }}
              transition={{ duration: TRANSITION_DURATION, ease: 'easeOut' }}
            />
          </AnimatePresence>
        </div>
      </div>

      <div className="nova-hero-dots" role="tablist" aria-label="Hero slides">
        {HERO_SLIDES.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`Show slide ${index + 1}: ${slide.titleLines.join(' ')}`}
            className={`nova-hero-dot ${index === activeIndex ? 'is-active' : ''}`}
            onClick={() => setActiveIndex(index)}
            onKeyDown={(e) => handleDotKeyDown(e, index)}
          />
        ))}
      </div>
    </section>
  );
}
