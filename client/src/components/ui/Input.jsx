import React from 'react';

function Input({
  label,
  error,
  icon,
  className = '',
  id,
  type = 'text',
  ...props
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-ink mb-1.5 uppercase tracking-wider">
          {label}
        </label>
      )}

      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted">
            {icon}
          </div>
        )}

        <input
          id={inputId}
          type={type}
          className={`w-full bg-page border ${
            error ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-line focus:border-accent focus:ring-accent/20'
          } rounded-[6px] ${
            icon ? 'pl-10' : 'px-3.5'
          } pr-3.5 py-2.5 text-sm text-ink placeholder-muted/70 focus:outline-none focus:ring-2 transition-colors ${className}`}
          {...props}
        />
      </div>

      {error && (
        <p className="mt-1.5 text-xs text-danger flex items-center gap-1">
          <span>⚠️</span>
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export default Input;
