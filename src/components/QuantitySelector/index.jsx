import './QuantitySelector.css';

/**
 * Reusable quantity stepper with accessible minus/plus controls clamped to 1..max.
 */
export default function QuantitySelector({
  value,
  min = 1,
  max = 99,
  disabled = false,
  onChange,
}) {
  const handleDecrement = () => {
    if (disabled || value <= min) return;
    onChange(value - 1);
  };

  const handleIncrement = () => {
    if (disabled || value >= max) return;
    onChange(value + 1);
  };

  return (
    <div className="nova-qty-selector" role="group" aria-label="Quantity selector">
      <button
        type="button"
        className="nova-qty-btn"
        aria-label="Decrease quantity"
        disabled={disabled || value <= min}
        onClick={handleDecrement}
      >
        &minus;
      </button>
      <span className="nova-qty-value" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="nova-qty-btn"
        aria-label="Increase quantity"
        disabled={disabled || value >= max}
        onClick={handleIncrement}
      >
        +
      </button>
    </div>
  );
}
