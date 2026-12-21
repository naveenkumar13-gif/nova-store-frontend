import './FormInput.css';

/**
 * Accessible form input with leading icon, optional trailing toggle button, and inline error.
 */
export default function FormInput({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
  icon,
  trailingAction,
  error,
}) {
  const errorId = `${id}-error`;

  return (
    <div className="nova-form-field">
      <label htmlFor={id} className="nova-form-label">
        {label}
      </label>

      <div className={`nova-input-group ${error ? 'has-error' : ''}`}>
        {icon && <span className="nova-input-icon">{icon}</span>}

        <input
          id={id}
          type={type}
          className="form-control nova-input-control"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />

        {trailingAction && <div className="nova-input-trailing">{trailingAction}</div>}
      </div>

      {error && (
        <div id={errorId} className="nova-input-error" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
