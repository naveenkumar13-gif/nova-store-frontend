import './Button.css';

/**
 * Reusable button supporting primary blue and Google/outline variants.
 */
export default function Button({
  type = 'button',
  variant = 'primary',
  fullWidth = false,
  disabled = false,
  className = '',
  onClick,
  children,
}) {
  const variantClass =
    variant === 'google'
      ? 'nova-ui-btn-google'
      : variant === 'outline'
        ? 'nova-ui-btn-outline'
        : 'nova-ui-btn-primary';

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`btn nova-ui-btn ${variantClass} ${fullWidth ? 'w-100' : ''} ${className}`.trim()}
    >
      {children}
    </button>
  );
}
