import { handleImageError } from '../../../../utils/productMapper';
import WishlistButton from '../../../../components/WishlistButton';
import './ProductGallery.css';

/**
 * Product image gallery with vertical desktop thumbnails, horizontal mobile strip,
 * main preview container, and top-right wishlist button.
 */
export default function ProductGallery({
  images,
  activeImage,
  onSelectImage,
  productName,
  isWishlisted,
  onToggleWishlist,
}) {
  const uniqueImages = Array.from(new Set(images.filter(Boolean)));

  return (
    <div className="nova-gallery-wrap">
      {uniqueImages.length > 0 && (
        <div className="nova-gallery-thumbs" role="group" aria-label="Product views">
          {uniqueImages.map((imgUrl, index) => {
            const isActive = activeImage === imgUrl;
            return (
              <button
                key={`${imgUrl}-${index}`}
                type="button"
                className={`nova-gallery-thumb-btn ${isActive ? 'is-active' : ''}`}
                aria-label={`View image ${index + 1} of ${productName}`}
                aria-pressed={isActive}
                onClick={() => onSelectImage(imgUrl)}
              >
                <img
                  src={imgUrl}
                  alt=""
                  className="nova-gallery-thumb-img"
                  loading="lazy"
                  decoding="async"
                  onError={handleImageError}
                />
              </button>
            );
          })}
        </div>
      )}

      <div className="nova-gallery-main">
        <WishlistButton
          className="nova-gallery-wishlist"
          isWishlisted={isWishlisted}
          onToggle={onToggleWishlist}
          ariaLabel={
            isWishlisted ? `Remove ${productName} from wishlist` : `Add ${productName} to wishlist`
          }
          size={19}
        />

        <img
          src={activeImage}
          alt={productName}
          className="nova-gallery-main-img"
          onError={handleImageError}
        />
      </div>
    </div>
  );
}
