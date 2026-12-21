import heroSlide1Img from '../assets/hero-slide-1.jpg';
import heroSlide2Img from '../assets/hero-slide-2.jpg';
import heroSlide3Img from '../assets/hero-slide-3.jpg';

/**
 * Three-slide hero carousel configuration using the generated studio electronics artwork.
 */
export const HERO_SLIDES = [
  {
    id: 'collection',
    titleLines: ['Upgrade Your', 'Tech Lifestyle'],
    descriptionLines: ['Latest laptops, smartphones,', 'accessories and more.'],
    ctaLabel: 'Shop Now',
    ctaTo: '/products',
    image: heroSlide1Img,
    imageAlt: 'Silver laptop with blue screen, black headphones, smartwatch, and smartphone',
  },
  {
    id: 'smartphones',
    titleLines: ['Flagship', 'Smartphones'],
    descriptionLines: ['Pro-grade cameras, OLED displays', 'and all-day 5G performance.'],
    ctaLabel: 'Shop Now',
    ctaTo: '/products?category=smartphones',
    image: heroSlide2Img,
    imageAlt: 'Two flagship smartphones showing front display and rear camera module',
  },
  {
    id: 'laptops-accessories',
    titleLines: ['Laptops &', 'Pro Accessories'],
    descriptionLines: ['Ultralight workstations, studio audio,', 'keyboards and wireless gear.'],
    ctaLabel: 'Shop Now',
    ctaTo: '/products?category=laptops',
    image: heroSlide3Img,
    imageAlt: 'Slim silver laptop, black headphones, wireless keyboard, and mouse',
  },
];
