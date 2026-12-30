import React, { useEffect } from 'react';

function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
  className = ''
}) {
  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 animate-fadeIn">
      {/* Backdrop Click Listener */}
      <div className="fixed inset-0" onClick={onClose}></div>

      {/* Modal Card Content */}
      <div
        className={`relative z-10 w-full ${maxWidth} bg-page border border-line rounded-[6px] shadow-panel p-6 sm:p-7 overflow-hidden animate-scaleUp ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-5 pb-4 border-b border-line">
          <div>
            {title && <h3 className="text-xl font-semibold font-heading text-ink">{title}</h3>}
            {subtitle && <p className="text-muted text-xs mt-1">{subtitle}</p>}
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-[6px] bg-transparent hover:bg-panel text-muted hover:text-ink border border-transparent hover:border-line flex items-center justify-center text-sm transition-colors cursor-pointer"
            title="Close"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div>{children}</div>
      </div>
    </div>
  );
}

export default Modal;
