import { StarIcon } from '../Icons';
import './Rating.css';

/**
 * Reusable star rating + review count display.
 */
export default function Rating({ value, reviewCountLabel }) {
  if (typeof value !== 'number') {
    return null;
  }

  return (
    <div
      className="nova-rating"
      aria-label={`Rated ${value.toFixed(1)} out of 5${
        reviewCountLabel ? ` (${reviewCountLabel} reviews)` : ''
      }`}
    >
      <span className="nova-rating-star">
        <StarIcon size={15} />
      </span>
      <span className="nova-rating-value">{value.toFixed(1)}</span>
      {reviewCountLabel && <span className="nova-rating-count">({reviewCountLabel})</span>}
    </div>
  );
}
