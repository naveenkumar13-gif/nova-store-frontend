import { Link } from 'react-router-dom';
import { handleImageError } from '../../utils/productMapper';
import './CategoryCard.css';

/**
 * Reusable category tile with product thumbnail image and centered label.
 */
export default function CategoryCard({ label, image, to }) {
  return (
    <Link to={to} className="nova-cat-card">
      <div className="nova-cat-thumb-wrap">
        <img
          src={image}
          alt={label}
          className="nova-cat-thumb"
          loading="lazy"
          decoding="async"
          onError={handleImageError}
        />
      </div>
      <span className="nova-cat-label">{label}</span>
    </Link>
  );
}
