import './VariantSelectors.css';

/**
 * Interactive Color swatches and Storage variant buttons.
 */
export default function VariantSelectors({
  colors = [],
  selectedColor,
  onSelectColor,
  variants = [],
  selectedStorage,
  onSelectStorage,
}) {
  return (
    <div className="d-flex flex-column gap-3">
      {colors.length > 0 && (
        <div>
          <div className="small mb-2">
            <span className="fw-bold text-dark">Color:</span>{' '}
            <span className="text-secondary fw-medium">{selectedColor?.name || colors[0].name}</span>
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2" role="group" aria-label="Color options">
            {colors.map((color) => {
              const isSelected = selectedColor?.name === color.name;
              return (
                <button
                  key={color.name}
                  type="button"
                  className={`nova-swatch-btn ${isSelected ? 'is-selected' : ''}`}
                  style={{ backgroundColor: color.hex }}
                  aria-label={`Select color ${color.name}`}
                  aria-pressed={isSelected}
                  title={color.name}
                  onClick={() => onSelectColor(color)}
                />
              );
            })}
          </div>
        </div>
      )}

      {variants.length > 0 && (
        <div>
          <div className="small fw-bold text-dark mb-2">Storage:</div>
          <div className="d-flex flex-wrap gap-2" role="group" aria-label="Storage options">
            {variants.map((variant) => {
              const isSelected = selectedStorage === variant.storage;
              return (
                <button
                  key={variant.storage}
                  type="button"
                  className={`nova-storage-btn ${isSelected ? 'is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectStorage(variant)}
                >
                  {variant.storage}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
