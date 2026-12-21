import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '../Icons';
import './SectionHeading.css';

/**
 * Reusable section heading with title and right-aligned "View All ->" link.
 */
export default function SectionHeading({ id, title, viewAllTo = '/products', viewAllLabel = 'View All' }) {
  return (
    <div className="nova-section-heading">
      <h2 id={id} className="nova-section-title">
        {title}
      </h2>
      {viewAllTo && (
        <Link to={viewAllTo} className="nova-section-link">
          <span>{viewAllLabel}</span>
          <ArrowRightIcon size={15} />
        </Link>
      )}
    </div>
  );
}
