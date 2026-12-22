import { useCallback, useEffect, useState } from 'react';
import { getFeaturedElectronics } from '../../services/productService';
import { usePageMeta } from '../../hooks/usePageMeta';
import HeroBanner from './components/HeroBanner';
import CategorySection from './components/CategorySection';
import FeaturedProducts from './components/FeaturedProducts';
import PageMountMotion from '../../components/PageMountMotion';
import './home.css';

/**
 * Storefront landing page matching the NOVA STORE reference design:
 * HeroBanner, 6-card CategorySection, and 4-card FeaturedProducts.
 */
export default function HomePage() {
  usePageMeta({
    title: 'NOVA STORE — Electronics, Mobiles, Laptops & Audio',
    description:
      'Shop the latest smartphones, laptops, wireless audio, wearables, and electronics accessories at NOVA STORE.',
  });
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
    <PageMountMotion className="nova-home-page">
      <HeroBanner />
      <CategorySection />
      <FeaturedProducts
        products={featured}
        isLoading={isLoading}
        error={error}
        onRetry={handleRetry}
      />
    </PageMountMotion>
  );
}
