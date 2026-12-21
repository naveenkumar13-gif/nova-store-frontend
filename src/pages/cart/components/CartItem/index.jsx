import { Link } from 'react-router-dom';
import { formatCurrency } from '../../../../utils/money';
import { handleImageError } from '../../../../utils/productMapper';
import QuantitySelector from '../../../../components/QuantitySelector';
import { TrashIcon } from '../../../../components/Icons';
import './CartItem.css';

/**
 * Single cart item row with thumbnail, title/variant, quantity stepper, line total, and remove action.
 */
export default function CartItem({ item, onUpdateQuantity, onRemove }) {
  const displayTitle = item.storage ? `${item.name} (${item.storage})` : item.name;
  const subtitleParts = [item.color, !item.color && item.brand ? item.brand : null].filter(Boolean);
  const subtitle = subtitleParts.join(' - ');
  const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 1);
  const maxStock = item.stock > 0 ? item.stock : 99;

  return (
    <div className="nova-cart-item">
      <Link to={`/products/${item.id}`} className="nova-cart-item-thumb-wrap" tabIndex={-1}>
        <img
          src={item.image}
          alt={item.name}
          className="nova-cart-item-thumb"
          loading="lazy"
          decoding="async"
          onError={handleImageError}
        />
      </Link>

      <div className="nova-cart-item-info">
        <Link to={`/products/${item.id}`} className="nova-cart-item-title">
          {displayTitle}
        </Link>
        {subtitle && <div className="nova-cart-item-meta">{subtitle}</div>}
      </div>

      <div className="nova-cart-item-controls">
        <QuantitySelector
          value={item.quantity}
          min={1}
          max={maxStock}
          onChange={(nextQty) => onUpdateQuantity(item.itemKey, nextQty)}
        />

        <div className="nova-cart-item-price">
          {formatCurrency(lineTotal, item.currency || 'INR')}
        </div>

        <button
          type="button"
          className="nova-cart-remove-btn"
          aria-label={`Remove ${displayTitle} from cart`}
          onClick={() => onRemove(item.itemKey)}
        >
          <TrashIcon size={18} />
        </button>
      </div>
    </div>
  );
}
