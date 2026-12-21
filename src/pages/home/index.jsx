import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CURATED_CATEGORIES, FEATURED_ELECTRONICS_CONFIG } from '../../config/homeConfig';
import { getFeaturedElectronics } from '../../services/productService';
import ProductGrid from '../../components/ProductGrid';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';
import './home.css';

/**
 * Storefront landing page featuring the NOVA STORE hero, curated electronics
 * categories, and live featured electronics from DummyJSON.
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
    const controller = new AbortController();
    let isActive = true;

    async function loadFeatured() {
      setIsLoading(true);
      setError(null);
      try {
        const items = await getFeaturedElectronics(FEATURED_ELECTRONICS_CONFIG.categories, {
          limitPerCategory: FEATURED_ELECTRONICS_CONFIG.limitPerCategory,
          signal: controller.signal,
        });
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
      controller.abort();
    };
  }, [retryToken]);

  return (
    <div className="d-flex flex-column gap-5">
      {/* Hero Section */}
      <section className="nova-hero" aria-labelledby="hero-heading">
        <div className="row align-items-center g-4">
          <div className="col-12 col-lg-7">
            <span className="nova-hero-eyebrow">NOVA STORE &bull; Electronics</span>
            <h1 id="hero-heading" className="display-5 fw-bold mb-3">
              Modern electronics, built for everyday work and play.
            </h1>
            <p className="lead text-white-50 mb-4">
              Explore curated smartphones, laptops, tablets, and accessories in our clean
              blue-and-white storefront.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link to="/products" className="btn btn-light btn-lg fw-semibold text-primary-emphasis">
                Shop All Products
              </Link>
              <Link to="/products?category=laptops" className="btn btn-outline-light btn-lg">
                Browse Laptops
              </Link>
            </div>
          </div>

          <div className="col-12 col-lg-5">
            <div className="nova-hero-panel">
              <h2 className="h5 fw-semibold text-white mb-2">Storefront Highlights</h2>
              <ul className="list-unstyled small text-white-50 d-flex flex-column gap-2 mb-0">
                <li>&bull; Curated electronics catalog with instant search</li>
                <li>&bull; Category filtering, sorting, and pagination</li>
                <li>&bull; Local cart &amp; demo checkout workflow</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Category Controls */}
      <section aria-labelledby="categories-heading">
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 mb-3">
          <div>
            <h2 id="categories-heading" className="h4 fw-bold mb-1">
              Shop by Category
            </h2>
            <p className="text-secondary small mb-0">
              Jump directly to curated electronics departments.
            </p>
          </div>
          <Link to="/products" className="btn btn-sm btn-nova-outline">
            View Full Catalog
          </Link>
        </div>

        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3">
          {CURATED_CATEGORIES.map((category) => (
            <div className="col" key={category.slug}>
              <Link
                to={`/products?category=${encodeURIComponent(category.slug)}`}
                className="nova-category-card"
              >
                <div>
                  <span className="nova-category-tag">Department</span>
                  <h3 className="h5 fw-bold mt-1 mb-2">{category.label}</h3>
                  <p className="small text-secondary mb-3">{category.description}</p>
                </div>
                <span className="small fw-semibold text-primary">
                  Browse {category.label} &rarr;
                </span>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section aria-labelledby="featured-heading">
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 mb-3">
          <div>
            <h2 id="featured-heading" className="h4 fw-bold mb-1">
              Featured Electronics
            </h2>
            <p className="text-secondary small mb-0">
              Curated smartphones, laptops, tablets, and accessories.
            </p>
          </div>
          <Link to="/products" className="btn btn-sm btn-nova-primary">
            Explore Catalog
          </Link>
        </div>

        {isLoading && <LoadingState count={4} label="Loading featured electronics..." />}

        {!isLoading && error && (
          <ErrorState
            title="Could not load featured products"
            message={error.message}
            onRetry={handleRetry}
          />
        )}

        {!isLoading && !error && featured.length === 0 && (
          <EmptyState
            title="No featured products available"
            message="Browse the full catalog to see all available items."
          >
            <Link to="/products" className="btn btn-nova-primary btn-sm">
              Browse Catalog
            </Link>
          </EmptyState>
        )}

        {!isLoading && !error && featured.length > 0 && <ProductGrid products={featured} />}
      </section>
    </div>
  );
}
