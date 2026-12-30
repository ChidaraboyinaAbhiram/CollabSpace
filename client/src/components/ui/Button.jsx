import React from 'react';

function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  onClick,
  type = 'button',
  className = '',
  ...props
}) {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-[6px] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-5 py-2.5 text-base gap-2.5',
    icon: 'p-2 rounded-[6px]'
  };

  const variantStyles = {
    primary: 'bg-accent hover:bg-accent-hover text-white border border-accent',
    secondary: 'bg-page hover:bg-panel text-ink border border-line',
    danger: 'bg-danger hover:bg-danger-hover text-white border border-danger',
    ghost: 'bg-transparent hover:bg-panel text-muted hover:text-ink border border-transparent',
    success: 'bg-success hover:bg-success-hover text-white border border-success'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
      ) : icon ? (
        <span className="text-sm leading-none">{icon}</span>
      ) : null}
      {children}
    </button>
  );
}

export default Button;
