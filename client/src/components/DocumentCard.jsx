import React from 'react';
import { useNavigate } from 'react-router-dom';

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  middot: '·',
  mdash: '—',
  ndash: '–',
  hellip: '…',
};

function decodeHtmlEntities(text = '') {
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (match, entity) => {
    if (entity[0] === '#') {
      const code = entity[1] === 'x' || entity[1] === 'X'
        ? parseInt(entity.slice(2), 16)
        : parseInt(entity.slice(1), 10);
      if (!Number.isNaN(code) && code >= 0 && code <= 0x10ffff) {
        return String.fromCodePoint(code);
      }
      return match;
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

function DocumentCard({ doc, onRequestDelete }) {
  const navigate = useNavigate();

  const handleRowClick = () => {
    navigate(`/document/${doc.id}`);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Just now';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const previewText = doc.content
    ? decodeHtmlEntities(doc.content.replace(/<[^>]*>/g, ' '))
        .replace(/\s+/g, ' ')
        .trim()
        .substring(0, 140)
    : '';

  return (
    <div
      onClick={handleRowClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleRowClick();
        }
      }}
      className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-3.5 bg-page hover:bg-panel border-b border-line last:border-b-0 transition-colors duration-150 cursor-pointer focus:outline-none focus:bg-panel"
    >
      {/* Icon, Title & Preview */}
      <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
        <div className="w-9 h-9 rounded-[6px] bg-panel border border-line flex items-center justify-center text-lg shrink-0">
          {doc.icon || '📄'}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-semibold font-heading text-ink text-[15px] group-hover:text-accent transition-colors truncate">
            {doc.title || 'Untitled Document'}
          </h3>
          <p className="text-muted text-xs truncate mt-0.5">
            {previewText || 'Empty document. Click to start writing...'}
          </p>
        </div>
      </div>

      {/* Date & Actions */}
      <div className="flex items-center justify-between sm:justify-end gap-4 pl-12 sm:pl-0 shrink-0">
        <span className="text-xs text-muted whitespace-nowrap">
          {formatDate(doc.updatedAt || doc.createdAt)}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRequestDelete(doc);
            }}
            title="Delete Document"
            aria-label={`Delete ${doc.title || 'Untitled Document'}`}
            className="sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 px-2 py-1 text-muted hover:text-danger hover:bg-danger-soft rounded-[6px] text-xs font-medium transition-colors cursor-pointer"
          >
            Delete
          </button>

          <span className="text-xs font-semibold text-accent hidden sm:inline">
            Open →
          </span>
        </div>
      </div>
    </div>
  );
}

export default React.memo(DocumentCard);
