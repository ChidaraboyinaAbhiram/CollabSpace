import React from 'react';

function Badge({
  children,
  variant = 'neutral',
  dot = false,
  className = ''
}) {
  const variantStyles = {
    neutral: 'bg-panel border-line text-muted',
    primary: 'bg-accent-soft/60 border-accent/25 text-accent',
    success: 'bg-success-soft border-success/25 text-success',
    warning: 'bg-highlight/60 border-amber-300 text-ink',
    danger: 'bg-danger-soft border-danger/25 text-danger'
  };

  const dotColors = {
    neutral: 'bg-muted',
    primary: 'bg-accent',
    success: 'bg-success',
    warning: 'bg-amber-600',
    danger: 'bg-danger'
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-[6px] border ${variantStyles[variant]} ${className}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant]}`}></span>}
      {children}
    </span>
  );
}

export default Badge;
