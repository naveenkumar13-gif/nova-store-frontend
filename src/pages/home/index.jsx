import { useCallback, useEffect, useState } from 'react';
import { getFeaturedElectronics } from '../../services/productService';
import HeroBanner from './components/HeroBanner';
import CategorySection from './components/CategorySection';
import FeaturedProducts from './components/FeaturedProducts';
import './home.css';

/**
 * Storefront landing page matching the NOVA STORE reference design:
 * HeroBanner, 6-card CategorySection, and 4-card FeaturedProducts.
 */
export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);

  const handleRetry = useCallback(() => {
    setRetryToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let isActive = true;

    async function loadFeatured() {
      setIsLoading(true);
      setError(null);
      try {
        const items = await getFeaturedElectronics();
        if (isActive) {
          setFeatured(items);
        }
      } catch (err) {
        if (isActive && !err?.isAborted) {
          setError(err);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadFeatured();

    return () => {
      isActive = false;
    };
  }, [retryToken]);

  return (
    <div className="nova-home-page">
      <HeroBanner />
      <CategorySection />
      <FeaturedProducts
        products={featured}
        isLoading={isLoading}
        error={error}
        onRetry={handleRetry}
      />
    </div>
  );
}
