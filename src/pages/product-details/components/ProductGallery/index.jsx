import { handleImageError } from '../../../../utils/productMapper';
import { HeartIcon } from '../../../../components/Icons';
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
                  onError={handleImageError}
                />
              </button>
            );
          })}
        </div>
      )}

      <div className="nova-gallery-main">
        <button
          type="button"
          className={`nova-gallery-wishlist ${isWishlisted ? 'is-wishlisted' : ''}`}
          aria-pressed={isWishlisted}
          aria-label={
            isWishlisted ? `Remove ${productName} from wishlist` : `Add ${productName} to wishlist`
          }
          onClick={onToggleWishlist}
        >
          <HeartIcon size={19} filled={isWishlisted} />
        </button>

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
