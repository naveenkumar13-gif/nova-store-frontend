import { useEffect, useMemo, useRef, useState } from 'react';
import './SearchableSelect.css';

/**
 * Accessible searchable dropdown supporting filtering, keyboard navigation,
 * loading/error states, and optional manual-entry fallback.
 */
export default function SearchableSelect({
  id,
  label,
  required = false,
  options = [],
  value,
  onChange,
  placeholder = 'Search or select...',
  disabled = false,
  isLoading = false,
  loadError = '',
  error = '',
  allowManualEntry = false,
  manualTriggerLabel = 'My city is not listed — enter manually',
  onRequestManualEntry,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef(null);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSelect = (option) => {
    onChange(option);
    setQuery('');
    setIsOpen(false);
  };

  const handleKeyDown = (event) => {
    if (disabled) return;
    if (!isOpen && (event.key === 'ArrowDown' || event.key === 'Enter')) {
      event.preventDefault();
      setIsOpen(true);
      setHighlightedIndex(0);
      return;
    }
    if (!isOpen) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length > 0 ? (prev + 1) % filteredOptions.length : 0
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length > 0
          ? (prev - 1 + filteredOptions.length) % filteredOptions.length
          : 0
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (filteredOptions[highlightedIndex]) {
        handleSelect(filteredOptions[highlightedIndex]);
      }
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      setQuery('');
    }
  };

  const displayValue = isOpen ? query : value || '';
  const errorId = `${id}-error`;

  return (
    <div ref={containerRef} className="nova-searchable-select">
      <label htmlFor={id} className="nova-checkout-label">
        {label} {required && <span className="text-danger">*</span>}
      </label>

      <div className="position-relative">
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={`${id}-listbox`}
          aria-autocomplete="list"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          disabled={disabled}
          className={`form-control nova-checkout-input pe-4 ${error ? 'is-invalid' : ''}`}
          placeholder={isLoading ? 'Loading...' : placeholder}
          value={displayValue}
          onFocus={() => {
            if (!disabled) {
              setIsOpen(true);
              setQuery('');
              setHighlightedIndex(0);
            }
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
            setHighlightedIndex(0);
          }}
          onKeyDown={handleKeyDown}
        />

        <span className="nova-select-chevron" aria-hidden="true">
          &#9662;
        </span>

        {isOpen && !disabled && (
          <div id={`${id}-listbox`} role="listbox" className="nova-select-menu">
            {isLoading ? (
              <div className="nova-select-empty">Loading locations...</div>
            ) : loadError ? (
              <div className="nova-select-empty text-danger">{loadError}</div>
            ) : filteredOptions.length > 0 ? (
              filteredOptions.map((option, idx) => {
                const isSelected = option === value;
                const isHighlighted = idx === highlightedIndex;
                return (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`nova-select-option ${isSelected ? 'is-selected' : ''} ${
                      isHighlighted ? 'is-highlighted' : ''
                    }`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelect(option);
                    }}
                  >
                    {option}
                  </button>
                );
              })
            ) : (
              <div className="nova-select-empty">No matching options found.</div>
            )}

            {allowManualEntry && onRequestManualEntry && (
              <button
                type="button"
                className="nova-select-manual-btn"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setIsOpen(false);
                  onRequestManualEntry(query.trim());
                  setQuery('');
                }}
              >
                {manualTriggerLabel}
              </button>
            )}
          </div>
        )}
      </div>

      {error && (
        <div id={errorId} className="invalid-feedback d-block" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
