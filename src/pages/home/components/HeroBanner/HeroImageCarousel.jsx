import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import heroSlide1Img from '../../../../assets/hero-slide-1.jpg';
import heroSlide2Img from '../../../../assets/hero-slide-2.jpg';
import heroSlide3Img from '../../../../assets/hero-slide-3.jpg';
import './HeroImageCarousel.css';

const CAROUSEL_ITEMS = [
  {
    id: 'collection',
    label: 'Electronics',
    to: '/products',
    image: heroSlide1Img,
    alt: 'Silver laptop with blue screen, black headphones, smartwatch, and smartphone',
    // bgColor: '#e4efff',
  },
  {
    id: 'smartphones',
    label: 'Smartphones',
    to: '/products?category=smartphones',
    image: heroSlide2Img,
    alt: 'Two flagship smartphones showing front OLED display and rear camera module',
    // bgColor: '#e4efff',
  },
  {
    id: 'laptops-accessories',
    label: 'Laptops & Gear',
    to: '/products?category=laptops',
    image: heroSlide3Img,
    alt: 'Slim silver laptop, black headphones, wireless keyboard, and mouse',
    // bgColor: '#e4efff',
  },
];

const AUTO_INTERVAL_MS = 3500;

/**
 * Framed auto-looping hero image carousel with the 3 custom studio electronics compositions.
 */
export default function HeroImageCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (isPaused || prefersReducedMotion) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % CAROUSEL_ITEMS.length);
    }, AUTO_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion]);

  const currentItem = CAROUSEL_ITEMS[activeIndex];

  return (
    <div
      className="nova-hero-carousel-card"
      style={{ backgroundColor: currentItem.bgColor }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <Link to={currentItem.to} className="nova-hero-carousel-badge">
        {currentItem.label}
      </Link>

      <div className="nova-hero-carousel-stage">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentItem.id}
            src={currentItem.image}
            alt={currentItem.alt}
            className="nova-hero-carousel-img"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 1.01 }}
            transition={{ duration: 0.45, ease: 'easeInOut' }}
          />
        </AnimatePresence>
      </div>

      <div className="nova-hero-carousel-dots" role="tablist" aria-label="Hero product showcase">
        {CAROUSEL_ITEMS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`Show ${item.label}`}
            className={`nova-hero-carousel-dot ${index === activeIndex ? 'is-active' : ''}`}
            onClick={() => setActiveIndex(index)}
          />
        ))}
      </div>
    </div>
  );
}
