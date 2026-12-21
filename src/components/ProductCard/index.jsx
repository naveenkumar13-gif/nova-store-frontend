import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/money';
import { handleImageError } from '../../utils/productMapper';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../hooks/useWishlist';
import { CartIcon, HeartIcon } from '../Icons';
import Rating from '../Rating';
import './ProductCard.css';

/**
 * Reusable storefront product card with shared wishlist heart, thumbnail, title, price, rating,
 * and optional full-width Add to Cart button.
 */
export default function ProductCard({ product, showAddToCart = false }) {
  const [justAdded, setJustAdded] = useState(false);
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const wishlisted = isWishlisted(product.id);
  const hasPrice = typeof product.price === 'number' && Number.isFinite(product.price);
  const isOutOfStock = (product.stock ?? 0) <= 0;
  const hasOriginalPrice =
    hasPrice &&
    typeof product.originalPrice === 'number' &&
    product.originalPrice > product.price;
  const hasDiscount = typeof product.discountPercent === 'number' && product.discountPercent > 0;

  const handleAddToCart = () => {
    if (isOutOfStock || !hasPrice) return;
    addItem(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="card nova-product-card h-100">
      <button
        type="button"
        className={`nova-wishlist-btn ${wishlisted ? 'is-wishlisted' : ''}`}
        aria-pressed={wishlisted}
        aria-label={
          wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`
        }
        onClick={() => toggleWishlist(product.id)}
      >
        <HeartIcon size={17} filled={wishlisted} />
      </button>

      <Link to={`/products/${product.id}`} className="nova-product-media" tabIndex={-1}>
        <img
          src={product.thumbnail}
          alt={product.name}
          className="nova-product-img"
          loading="lazy"
          onError={handleImageError}
        />
      </Link>

      <div className="card-body d-flex flex-column gap-1 pt-2 pb-3 px-3">
        <h3 className="card-title nova-product-title mb-0">
          <Link to={`/products/${product.id}`} className="text-decoration-none text-dark">
            {product.name}
          </Link>
        </h3>

        <div className="d-flex align-items-center flex-wrap gap-2">
          {hasPrice ? (
            <span className="nova-product-price">
              {formatCurrency(product.price, product.currency || 'INR')}
            </span>
          ) : (
            <span className="nova-product-price text-secondary fs-6">Price unavailable</span>
          )}
          {hasOriginalPrice && (
            <span className="nova-product-original-price">
              {formatCurrency(product.originalPrice, product.currency || 'INR')}
            </span>
          )}
          {hasDiscount && (
            <span className="nova-product-discount-badge">
              {Math.round(product.discountPercent)}% OFF
            </span>
          )}
        </div>

        <div className="pt-1">
          <Rating value={product.rating} reviewCountLabel={product.reviewCountLabel} />
        </div>

        {showAddToCart && (
          <div className="mt-auto pt-2">
            <button
              type="button"
              className="btn nova-add-to-cart-btn"
              disabled={isOutOfStock || !hasPrice}
              onClick={handleAddToCart}
            >
              <CartIcon size={16} />
              <span>{isOutOfStock ? 'Out of Stock' : justAdded ? 'Added!' : 'Add to Cart'}</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
