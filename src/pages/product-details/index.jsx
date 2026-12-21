import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useProduct } from '../../hooks/useProduct';
import { formatCurrency } from '../../utils/money';
import { handleImageError } from '../../utils/productMapper';
import { getCategoryLabel } from '../../config/categories';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import './product-details.css';

function ProductDetailsContent({ product }) {
  const [selectedImage, setSelectedImage] = useState(
    () => product.images?.[0] || product.thumbnail
  );
  const [quantity, setQuantity] = useState(() => (product.stock > 0 ? 1 : 0));
  const [cartNotice, setCartNotice] = useState('');

  const isOutOfStock = product.stock <= 0;
  const activeImage = selectedImage || product.thumbnail;

  const handleQuantityChange = (event) => {
    const parsed = Math.floor(Number(event.target.value) || 1);
    const clamped = Math.max(1, Math.min(product.stock, parsed));
    setQuantity(clamped);
  };

  const handleAddToCartPlaceholder = () => {
    setCartNotice(
      `Selected ${quantity} × ${product.name}. Persistent cart actions will be connected in Phase 3.`
    );
  };

  return (
    <div className="d-flex flex-column gap-4">
      <nav aria-label="Breadcrumb">
        <ol className="breadcrumb small mb-0">
          <li className="breadcrumb-item">
            <Link to="/">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/products">Products</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      <article className="card nova-detail-card">
        <div className="card-body p-3 p-md-4 p-lg-5">
        <div className="row g-4 align-items-start">
          {/* Gallery */}
          <div className="col-12 col-md-6">
            <div className="nova-detail-main-media mb-3">
              <img
                src={activeImage}
                alt={product.name}
                className="nova-detail-main-img"
                onError={handleImageError}
              />
            </div>

            {product.images && product.images.length > 1 && (
              <div className="d-flex flex-wrap gap-2" role="group" aria-label="Product gallery">
                {product.images.map((imgUrl, index) => (
                  <button
                    key={`${imgUrl}-${index}`}
                    type="button"
                    className={`nova-detail-thumb-btn ${
                      activeImage === imgUrl ? 'active' : ''
                    }`}
                    aria-label={`View image ${index + 1} of ${product.name}`}
                    aria-pressed={activeImage === imgUrl}
                    onClick={() => setSelectedImage(imgUrl)}
                  >
                    <img
                      src={imgUrl}
                      alt=""
                      className="nova-detail-thumb-img"
                      onError={handleImageError}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="col-12 col-md-6 d-flex flex-column gap-3">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <Link
                to={`/products?category=${encodeURIComponent(product.category)}`}
                className="badge text-bg-primary text-decoration-none text-uppercase"
              >
                {getCategoryLabel(product.category)}
              </Link>
              {product.brand && (
                <span className="badge text-bg-light border text-secondary">
                  {product.brand}
                </span>
              )}
              {typeof product.rating === 'number' && (
                <span
                  className="small fw-semibold text-secondary ms-auto"
                  aria-label={`Rated ${product.rating} out of 5`}
                >
                  &#9733; {product.rating.toFixed(1)} / 5
                </span>
              )}
            </div>

            <h1 className="h2 fw-bold mb-0">{product.name}</h1>

            <div className="d-flex align-items-baseline gap-3">
              <span className="nova-detail-price">
                {formatCurrency(product.price, product.currency)}
              </span>
              <span
                className={`small fw-semibold ${isOutOfStock ? 'text-danger' : 'text-success'}`}
              >
                {isOutOfStock ? 'Out of stock' : `In stock (${product.stock} available)`}
              </span>
            </div>

            {product.description && (
              <p className="text-secondary mb-0">{product.description}</p>
            )}

            <hr className="my-1" />

            <div className="d-flex flex-wrap align-items-end gap-3">
              <div>
                <label htmlFor="detail-quantity" className="form-label small fw-semibold mb-1">
                  Quantity
                </label>
                <input
                  id="detail-quantity"
                  type="number"
                  className="form-control"
                  style={{ width: '96px' }}
                  min={isOutOfStock ? 0 : 1}
                  max={product.stock}
                  value={quantity}
                  disabled={isOutOfStock}
                  onChange={handleQuantityChange}
                />
              </div>

              <button
                type="button"
                className="btn btn-nova-primary px-4"
                disabled={isOutOfStock}
                onClick={handleAddToCartPlaceholder}
              >
                {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>

              <Link to="/products" className="btn btn-nova-outline">
                &larr; Back to Catalog
              </Link>
            </div>

            {cartNotice && (
              <div className="alert alert-info py-2 px-3 small mb-0" role="status">
                {cartNotice}
              </div>
            )}
          </div>
        </div>
        </div>
      </article>
    </div>
  );
}

/**
 * Product details page displaying gallery, metadata, stock availability, and quantity selector.
 */
export default function ProductDetailsPage() {
  const { id } = useParams();
  const { product, isLoading, error, retry } = useProduct(id);

  if (isLoading) {
    return <LoadingState variant="detail" label="Loading product details..." />;
  }

  if (error) {
    const isMissing = error.code === 'NOT_FOUND' || error.code === 'INVALID_ID';
    return (
      <ErrorState
        title={isMissing ? 'Product not found' : 'Unable to load product'}
        message={
          isMissing
            ? 'The product you are looking for does not exist or the ID is invalid.'
            : error.message
        }
        onRetry={isMissing ? undefined : retry}
      >
        <Link to="/products" className="btn btn-nova-outline btn-sm">
          &larr; Back to Catalog
        </Link>
      </ErrorState>
    );
  }

  if (!product) {
    return null;
  }

  return <ProductDetailsContent key={product.id} product={product} />;
}
