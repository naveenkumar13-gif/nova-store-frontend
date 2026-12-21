import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useProduct } from '../../hooks/useProduct';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../hooks/useWishlist';
import { formatCurrency } from '../../utils/money';
import { getCategoryLabel } from '../../config/categories';
import { CartIcon, StarIcon } from '../../components/Icons';
import QuantitySelector from '../../components/QuantitySelector';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import ProductGallery from './components/ProductGallery';
import VariantSelectors from './components/VariantSelectors';
import ProductTabs from './components/ProductTabs';
import './product-details.css';

function formatRatingValue(rating) {
  if (typeof rating !== 'number' || !Number.isFinite(rating)) {
    return '';
  }
  return rating % 1 === 0 ? rating.toFixed(1) : String(Number(rating.toFixed(2)));
}

function ProductRatingRow({ rating, reviewCount }) {
  if (typeof rating !== 'number') {
    return <span className="small text-secondary">No ratings yet</span>;
  }
  const fullStars = Math.round(rating);
  const formattedRating = formatRatingValue(rating);
  const formattedCount = new Intl.NumberFormat('en-US').format(reviewCount ?? 0);

  return (
    <div
      className="d-flex align-items-center gap-2 flex-wrap"
      aria-label={`Rated ${formattedRating} out of 5 from ${formattedCount} reviews`}
    >
      <div className="d-inline-flex align-items-center gap-1">
        {Array.from({ length: 5 }).map((_, idx) => (
          <span
            key={idx}
            style={{
              color: idx < fullStars ? 'var(--nova-star-color)' : '#cbd5e1',
              display: 'inline-flex',
            }}
          >
            <StarIcon size={17} />
          </span>
        ))}
      </div>
      <span className="small fw-semibold text-dark">
        {formattedRating}{' '}
        <span className="text-secondary fw-normal">({formattedCount} Reviews)</span>
      </span>
    </div>
  );
}

function ProductDetailsContent({ product }) {
  const navigate = useNavigate();
  const { addItem, buyNowItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const initialColor = product.colors?.[0] || null;
  const initialVariant = product.variants?.[0] || null;
  const initialStock = initialVariant?.stock ?? product.stock ?? 0;
  const minOrderQty =
    typeof product.minimumOrderQuantity === 'number' && product.minimumOrderQuantity > 1
      ? product.minimumOrderQuantity
      : 1;
  const effectiveMinQty = initialStock > 0 ? Math.min(minOrderQty, initialStock) : 1;

  const [selectedImage, setSelectedImage] = useState(
    () => product.images?.[0] || product.thumbnail
  );
  const [selectedColor, setSelectedColor] = useState(initialColor);
  const [selectedVariant, setSelectedVariant] = useState(initialVariant);
  const [quantity, setQuantity] = useState(() => (initialStock > 0 ? effectiveMinQty : 0));
  const [cartNotice, setCartNotice] = useState('');

  const activePrice = selectedVariant?.price ?? product.price;
  const activeOriginalPrice = selectedVariant?.originalPrice ?? product.originalPrice;
  const activeDiscount = selectedVariant?.discountPercent ?? product.discountPercent;
  const activeStock = selectedVariant?.stock ?? product.stock ?? 0;
  const hasPrice = typeof activePrice === 'number' && Number.isFinite(activePrice);
  const isOutOfStock = activeStock <= 0;
  const isPurchaseDisabled = isOutOfStock || !hasPrice;
  const activeMinQty = isOutOfStock ? 1 : Math.min(minOrderQty, activeStock);
  const availabilityLabel =
    product.availabilityStatus || (isOutOfStock ? 'Out of Stock' : 'In Stock');

  const displayTitle = selectedVariant?.storage
    ? `${product.name} (${selectedVariant.storage})`
    : product.name;

  const wishlisted = isWishlisted(product.id);
  const categoryLabel = getCategoryLabel(product.category);

  const handleSelectColor = (color) => {
    setSelectedColor(color);
    if (color.image) {
      setSelectedImage(color.image);
    }
    setCartNotice('');
  };

  const handleSelectStorage = (variant) => {
    setSelectedVariant(variant);
    setQuantity((prev) => {
      if (variant.stock <= 0) return 0;
      const nextMin = Math.min(minOrderQty, variant.stock);
      return Math.max(nextMin, Math.min(variant.stock, prev || nextMin));
    });
    setCartNotice('');
  };

  const buildActiveVariantPayload = () => ({
    color: selectedColor?.name || null,
    storage: selectedVariant?.storage || null,
    price: activePrice,
    stock: activeStock,
    image: selectedImage || product.thumbnail,
  });

  const handleAddToCart = () => {
    if (isPurchaseDisabled) return;
    addItem(product, quantity, buildActiveVariantPayload());
    const variantParts = [selectedColor?.name, selectedVariant?.storage].filter(Boolean);
    const suffix = variantParts.length > 0 ? ` (${variantParts.join(', ')})` : '';
    setCartNotice(`Added ${quantity} × ${product.name}${suffix} to your cart.`);
  };

  const handleBuyNow = () => {
    if (isPurchaseDisabled) return;
    buyNowItem(product, quantity, buildActiveVariantPayload());
    navigate('/checkout');
  };

  return (
    <div className="d-flex flex-column gap-3">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="nova-detail-breadcrumb">
        <Link to="/">Home</Link>
        <span className="mx-2" aria-hidden="true">
          &rsaquo;
        </span>
        <Link to={`/products?category=${encodeURIComponent(product.category)}`}>
          {categoryLabel}
        </Link>
        <span className="mx-2" aria-hidden="true">
          &rsaquo;
        </span>
        <span className="fw-semibold text-dark">{product.name}</span>
      </nav>

      {/* Two-column layout */}
      <div className="row g-4 g-lg-5 align-items-start mt-1">
        {/* Left column: Gallery + Tabs */}
        <div className="col-12 col-lg-6">
          <ProductGallery
            images={product.images || [product.thumbnail]}
            activeImage={selectedImage || product.thumbnail}
            onSelectImage={setSelectedImage}
            productName={product.name}
            isWishlisted={wishlisted}
            onToggleWishlist={() => toggleWishlist(product.id)}
          />

          <ProductTabs product={product} />
        </div>

        {/* Right column: Product info & actions */}
        <div className="col-12 col-lg-6 d-flex flex-column gap-3">
          <div>
            {(product.brand || product.sku) && (
              <div className="d-flex align-items-center flex-wrap gap-2 mb-1">
                {product.brand && <span className="nova-detail-brand">{product.brand}</span>}
                {product.sku && <span className="nova-detail-sku">SKU: {product.sku}</span>}
              </div>
            )}
            <h1 className="nova-detail-title mb-2">{displayTitle}</h1>
            <ProductRatingRow
              rating={product.rating}
              reviewCount={product.reviewCount ?? product.reviews?.length ?? 0}
            />
          </div>

          <div className="d-flex align-items-center flex-wrap gap-2">
            {hasPrice ? (
              <span className="nova-detail-price">
                {formatCurrency(activePrice, product.currency || 'INR')}
              </span>
            ) : (
              <span className="nova-detail-price text-secondary fs-5">Price unavailable</span>
            )}
            {hasPrice &&
              typeof activeOriginalPrice === 'number' &&
              activeOriginalPrice > activePrice && (
                <span className="nova-detail-original-price">
                  {formatCurrency(activeOriginalPrice, product.currency || 'INR')}
                </span>
              )}
            {typeof activeDiscount === 'number' && activeDiscount > 0 && (
              <span className="nova-discount-badge">{Math.round(activeDiscount)}% OFF</span>
            )}
          </div>

          {product.highlights && product.highlights.length > 0 && (
            <ul className="nova-highlights-list">
              {product.highlights.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          )}

          <VariantSelectors
            colors={product.colors}
            selectedColor={selectedColor}
            onSelectColor={handleSelectColor}
            variants={product.variants}
            selectedStorage={selectedVariant?.storage}
            onSelectStorage={handleSelectStorage}
          />

          <div>
            <div className="small fw-bold text-dark mb-2">
              Quantity:{' '}
              <span
                className={`fw-semibold ms-1 ${isOutOfStock ? 'text-danger' : 'text-success'}`}
              >
                {isOutOfStock
                  ? `(${availabilityLabel})`
                  : `(${availabilityLabel} · ${activeStock} available)`}
              </span>
              {minOrderQty > 1 && !isOutOfStock && (
                <span className="text-secondary fw-normal ms-2">
                  (Min. order: {activeMinQty})
                </span>
              )}
            </div>
            <QuantitySelector
              value={quantity}
              min={activeMinQty}
              max={activeStock}
              disabled={isPurchaseDisabled}
              onChange={setQuantity}
            />
          </div>

          <div className="d-flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              className="btn nova-detail-add-btn"
              disabled={isPurchaseDisabled}
              onClick={handleAddToCart}
            >
              <CartIcon size={18} />
              <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
            </button>

            <button
              type="button"
              className="btn nova-detail-buy-btn"
              disabled={isPurchaseDisabled}
              onClick={handleBuyNow}
            >
              Buy Now
            </button>
          </div>

          {cartNotice && (
            <div className="alert alert-success py-2 px-3 small mb-0" role="status">
              {cartNotice}{' '}
              <Link to="/cart" className="fw-semibold alert-link">
                View Cart
              </Link>
            </div>
          )}

          {(product.warrantyInformation ||
            product.shippingInformation ||
            product.returnPolicy ||
            product.weight ||
            product.dimensions) && (
            <div className="nova-detail-meta-card">
              {product.shippingInformation && (
                <div className="nova-detail-meta-row">
                  <span className="nova-detail-meta-label">Shipping</span>
                  <span className="nova-detail-meta-value">{product.shippingInformation}</span>
                </div>
              )}
              {product.warrantyInformation && (
                <div className="nova-detail-meta-row">
                  <span className="nova-detail-meta-label">Warranty</span>
                  <span className="nova-detail-meta-value">{product.warrantyInformation}</span>
                </div>
              )}
              {product.returnPolicy && (
                <div className="nova-detail-meta-row">
                  <span className="nova-detail-meta-label">Returns</span>
                  <span className="nova-detail-meta-value">{product.returnPolicy}</span>
                </div>
              )}
              {(product.weight || product.dimensions) && (
                <div className="nova-detail-meta-row">
                  <span className="nova-detail-meta-label">Dimensions / Weight</span>
                  <span className="nova-detail-meta-value">
                    {[
                      product.dimensions
                        ? `${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth} cm`
                        : null,
                      product.weight ? `${product.weight} g` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Product details page supporting /products/:id with loading skeleton,
 * not-found handling, and network retry.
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
            ? 'The product you are looking for does not exist or is not in the electronics catalog.'
            : error.message
        }
        onRetry={isMissing ? undefined : retry}
      >
        <Link to="/products" className="btn btn-nova-outline btn-sm">
          &larr; Back to Shop
        </Link>
      </ErrorState>
    );
  }

  if (!product) {
    return (
      <ErrorState
        title="Product not found"
        message="Product details are currently unavailable for this item."
      >
        <Link to="/products" className="btn btn-nova-outline btn-sm">
          &larr; Back to Shop
        </Link>
      </ErrorState>
    );
  }

  return <ProductDetailsContent key={product.id} product={product} />;
}
