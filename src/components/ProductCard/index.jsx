import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/money';
import { handleImageError } from '../../utils/productMapper';
import { getCategoryLabel } from '../../config/categories';
import './ProductCard.css';

/**
 * Reusable storefront product card displaying thumbnail, metadata, price, and detail link.
 */
export default function ProductCard({ product }) {
  const isOutOfStock = product.stock <= 0;

  return (
    <article className="card nova-product-card h-100">
      <Link to={`/products/${product.id}`} className="nova-product-media" tabIndex={-1}>
        <img
          src={product.thumbnail}
          alt={product.name}
          className="nova-product-img"
          loading="lazy"
          onError={handleImageError}
        />
      </Link>

      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
          <span className="nova-product-category">{getCategoryLabel(product.category)}</span>
          {typeof product.rating === 'number' && (
            <span className="small text-secondary" aria-label={`Rated ${product.rating} out of 5`}>
              &#9733; {product.rating.toFixed(1)}
            </span>
          )}
        </div>

        <h3 className="card-title h6 fw-bold mb-1 nova-product-title">
          <Link
            to={`/products/${product.id}`}
            className="text-decoration-none text-dark"
          >
            {product.name}
          </Link>
        </h3>

        {product.description && (
          <p className="card-text small text-secondary mb-3 flex-grow-1 nova-product-summary">
            {product.description}
          </p>
        )}

        <div className="d-flex justify-content-between align-items-center pt-2 border-top mt-auto">
          <div>
            <span className="nova-product-price d-block">{formatCurrency(product.price)}</span>
            <span className={`small ${isOutOfStock ? 'text-danger' : 'text-success'}`}>
              {isOutOfStock ? 'Out of stock' : 'In stock'}
            </span>
          </div>
          <Link to={`/products/${product.id}`} className="btn btn-sm btn-nova-outline">
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
