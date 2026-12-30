import React, { useState } from 'react';

function DeleteDocModal({ doc, isOpen, onClose, onConfirmDelete }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !doc) return null;

  const handleDelete = async () => {
    setError('');
    try {
      setIsDeleting(true);
      await onConfirmDelete(doc.id);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to delete document');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 animate-fadeIn">
      <div className="fixed inset-0" onClick={onClose}></div>

      <div
        className="relative z-10 max-w-md w-full bg-page border border-line rounded-[6px] p-6 shadow-panel animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warning Icon & Heading */}
        <div className="flex items-center gap-3 text-danger mb-4">
          <div className="w-10 h-10 rounded-[6px] bg-danger-soft border border-danger/25 flex items-center justify-center text-lg shrink-0">
            ⚠️
          </div>
          <div>
            <h2 className="text-lg font-semibold font-heading text-ink">Delete Document</h2>
            <p className="text-xs text-muted">This action cannot be undone.</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-danger-soft border border-danger/30 rounded-[6px] text-danger text-xs flex items-center gap-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <p className="text-sm text-muted mb-6 leading-relaxed">
          Are you sure you want to permanently delete{' '}
          <span className="font-semibold text-ink">"{doc.title || 'Untitled Document'}"</span>?
        </p>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-line">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 text-sm font-medium text-muted hover:text-ink hover:bg-panel border border-transparent hover:border-line rounded-[6px] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="px-4 py-2 bg-danger hover:bg-danger-hover disabled:opacity-50 text-white text-sm font-semibold rounded-[6px] transition-colors flex items-center gap-2 cursor-pointer"
          >
            {isDeleting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
                <span>Deleting...</span>
              </>
            ) : (
              'Delete Document'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteDocModal;
