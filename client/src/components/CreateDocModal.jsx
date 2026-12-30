import React, { useState } from 'react';

function CreateDocModal({ isOpen, onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('📄');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const icons = ['📄', '📝', '💡', '🚀', '📊', '🎯', '💻', '📚', '⚡', '🛠️'];

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      setIsSubmitting(true);
      await onCreate(title.trim() || 'Untitled Document', selectedIcon);
      setTitle('');
      setSelectedIcon('📄');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create document');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 animate-fadeIn">
      <div className="fixed inset-0" onClick={onClose}></div>

      <div
        className="relative z-10 max-w-md w-full bg-page border border-line rounded-[6px] p-6 shadow-panel animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5 pb-4 border-b border-line">
          <h2 className="text-xl font-semibold font-heading text-ink">Create New Document</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 flex items-center justify-center text-muted hover:text-ink hover:bg-panel rounded-[6px] text-sm leading-none transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-danger-soft border border-danger/30 rounded-[6px] text-danger text-xs flex items-center gap-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Icon Selector */}
          <div>
            <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">
              Choose Icon
            </label>
            <div className="flex flex-wrap gap-2">
              {icons.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setSelectedIcon(emoji)}
                  className={`w-10 h-10 rounded-[6px] text-xl flex items-center justify-center border transition-colors cursor-pointer ${
                    selectedIcon === emoji
                      ? 'bg-accent-soft/60 border-accent text-ink'
                      : 'bg-panel border-line hover:border-muted/50'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Title Input */}
          <div>
            <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">
              Document Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Project Roadmap 2026"
              className="w-full px-3.5 py-2.5 bg-page border border-line rounded-[6px] text-sm text-ink placeholder-muted/70 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors"
              autoFocus
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-line">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-muted hover:text-ink hover:bg-panel border border-transparent hover:border-line rounded-[6px] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-accent hover:bg-accent-hover disabled:opacity-50 text-white text-sm font-semibold rounded-[6px] transition-colors flex items-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
                  <span>Creating...</span>
                </>
              ) : (
                'Create Document'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateDocModal;
