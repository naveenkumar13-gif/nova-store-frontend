import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '../../../../components/Icons';
import heroElectronicsImg from '../../../../assets/hero-electronics.jpg';
import macbookImg from '../../../../assets/products/macbook-air.jpg';
import headphonesImg from '../../../../assets/products/sony-headphones.jpg';
import './HeroBanner.css';

const HERO_SLIDES = [
  {
    id: 'lifestyle',
    title: 'Upgrade Your Tech Lifestyle',
    description: 'Latest laptops, smartphones, accessories and more.',
    ctaLabel: 'Shop Now',
    ctaTo: '/products',
    image: heroElectronicsImg,
    imageAlt: 'Laptop, wireless headphones, smartwatch, and smartphone collection',
  },
  {
    id: 'laptops',
    title: 'Power Through Every Project',
    description: 'Ultralight laptops and high-speed mobile workstations.',
    ctaLabel: 'Explore Laptops',
    ctaTo: '/products?category=laptops',
    image: macbookImg,
    imageAlt: 'Silver MacBook Air laptop',
  },
  {
    id: 'audio',
    title: 'Immersive Studio Audio',
    description: 'Noise-cancelling headphones and everyday wireless gear.',
    ctaLabel: 'Shop Audio',
    ctaTo: '/products?category=mobile-accessories',
    image: headphonesImg,
    imageAlt: 'Wireless over-ear headphones',
  },
];

/**
 * Light-blue rounded hero banner with interactive 3-slide carousel indicators.
 */
export default function HeroBanner() {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentSlide = HERO_SLIDES[activeIndex];

  return (
    <section className="nova-hero-banner" aria-labelledby="hero-heading">
      <div className="row align-items-center g-4">
        <div className="col-12 col-md-5">
          <h1 id="hero-heading" className="nova-hero-title mb-3">
            {currentSlide.title}
          </h1>
          <p className="nova-hero-desc mb-4">{currentSlide.description}</p>
          <Link to={currentSlide.ctaTo} className="btn nova-hero-cta">
            <span>{currentSlide.ctaLabel}</span>
            <ArrowRightIcon size={17} />
          </Link>
        </div>

        <div className="col-12 col-md-7 nova-hero-media">
          <img
            src={currentSlide.image}
            alt={currentSlide.imageAlt}
            className="nova-hero-img"
          />
        </div>
      </div>

      <div className="nova-hero-dots" role="tablist" aria-label="Hero slides">
        {HERO_SLIDES.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`Show slide ${index + 1}: ${slide.title}`}
            className={`nova-hero-dot ${index === activeIndex ? 'is-active' : ''}`}
            onClick={() => setActiveIndex(index)}
          />
        ))}
      </div>
    </section>
  );
}
