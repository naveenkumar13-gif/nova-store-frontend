import { Link } from 'react-router-dom';
import SectionHeading from '../../../../components/SectionHeading';
import ProductGrid from '../../../../components/ProductGrid';
import LoadingState from '../../../../components/LoadingState';
import ErrorState from '../../../../components/ErrorState';
import EmptyState from '../../../../components/EmptyState';
import './FeaturedProducts.css';

/**
 * Four-column "Featured Products" section on the Home page.
 */
export default function FeaturedProducts({ products, isLoading, error, onRetry }) {
  return (
    <section className="nova-featured-section" aria-labelledby="featured-heading">
      <SectionHeading id="featured-heading" title="Featured Products" viewAllTo="/products" />

      {isLoading && <LoadingState count={4} label="Loading featured products..." />}

      {!isLoading && error && (
        <ErrorState
          title="Could not load featured products"
          message={error.message}
          onRetry={onRetry}
        />
      )}

      {!isLoading && !error && products.length === 0 && (
        <EmptyState
          title="No featured products available"
          message="Browse the full catalog to see all available items."
        >
          <Link to="/products" className="btn btn-nova-primary btn-sm">
            Browse Catalog
          </Link>
        </EmptyState>
      )}

      {!isLoading && !error && products.length > 0 && <ProductGrid products={products} />}
    </section>
  );
}
