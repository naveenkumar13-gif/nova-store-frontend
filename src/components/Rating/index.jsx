import { StarIcon } from '../Icons';
import './Rating.css';

/**
 * Reusable star rating + review count display.
 */
export default function Rating({ value, reviewCountLabel }) {
  if (typeof value !== 'number') {
    return null;
  }

  const formattedValue = value % 1 === 0 ? value.toFixed(1) : String(Number(value.toFixed(2)));

  return (
    <div
      className="nova-rating"
      aria-label={`Rated ${formattedValue} out of 5${
        reviewCountLabel ? ` (${reviewCountLabel} reviews)` : ''
      }`}
    >
      <span className="nova-rating-star">
        <StarIcon size={15} />
      </span>
      <span className="nova-rating-value">{formattedValue}</span>
      {reviewCountLabel && <span className="nova-rating-count">({reviewCountLabel})</span>}
    </div>
  );
}
