import React, { useState } from 'react';
import CommentCard from './CommentCard';
import Button from './ui/Button';

function CommentSidebar({
  isOpen,
  onClose,
  comments = [],
  currentUserId,
  onAddComment,
  onReply,
  onResolve,
  onDelete,
  pendingHighlight = null,
  onClearPendingHighlight
}) {
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'resolved'
  const [newCommentText, setNewCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const activeComments = comments.filter((c) => !c.resolved);
  const resolvedComments = comments.filter((c) => c.resolved);
  const displayedComments = activeTab === 'active' ? activeComments : resolvedComments;

  const handleCreateComment = async (e) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    setIsSubmitting(true);
    try {
      await onAddComment({
        content: newCommentText.trim(),
        highlightedText: pendingHighlight?.text || null,
        startIndex: pendingHighlight?.range?.index || null,
        endIndex: pendingHighlight?.range
          ? pendingHighlight.range.index + pendingHighlight.range.length
          : null
      });

      setNewCommentText('');
      if (onClearPendingHighlight) onClearPendingHighlight();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <aside className="fixed right-0 top-0 bottom-0 w-full sm:w-96 bg-page border-l border-line z-40 flex flex-col shadow-panel animate-fadeIn">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-line bg-panel flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-base">💬</span>
          <h3 className="font-semibold text-sm text-ink font-heading">Comments & Reviews</h3>
          <span className="px-2 py-0.5 rounded-[6px] bg-page border border-line text-accent text-xs font-semibold">
            {activeComments.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close comments"
          className="w-7 h-7 rounded-[6px] hover:bg-page border border-transparent hover:border-line text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
        >
          ✕
        </button>
      </div>

      {/* Tabs Filter */}
      <div className="flex border-b border-line bg-panel p-1.5 gap-1">
        <button
          type="button"
          onClick={() => setActiveTab('active')}
          className={`flex-1 py-1.5 rounded-[6px] text-xs font-semibold transition-colors cursor-pointer border ${
            activeTab === 'active'
              ? 'bg-page border-line text-accent'
              : 'bg-transparent border-transparent text-muted hover:text-ink'
          }`}
        >
          Active ({activeComments.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('resolved')}
          className={`flex-1 py-1.5 rounded-[6px] text-xs font-semibold transition-colors cursor-pointer border ${
            activeTab === 'resolved'
              ? 'bg-page border-line text-success'
              : 'bg-transparent border-transparent text-muted hover:text-ink'
          }`}
        >
          Resolved ({resolvedComments.length})
        </button>
      </div>

      {/* New Comment Composer (Draft Box) */}
      <div className="p-4 border-b border-line bg-page">
        {pendingHighlight && (
          <div className="mb-2.5 p-2 bg-highlight/45 border-l-2 border-amber-500 rounded-r-[4px] flex items-center justify-between gap-2">
            <span className="text-xs text-ink italic truncate">
              "{pendingHighlight.text}"
            </span>
            <button
              type="button"
              onClick={onClearPendingHighlight}
              title="Remove highlight anchor"
              aria-label="Remove highlight anchor"
              className="text-ink hover:text-danger text-xs font-bold cursor-pointer shrink-0"
            >
              ✕
            </button>
          </div>
        )}

        <form onSubmit={handleCreateComment} className="space-y-2">
          <textarea
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            placeholder={
              pendingHighlight
                ? 'Add a comment on highlighted text...'
                : 'Write a general document note or question...'
            }
            rows={2}
            className="w-full px-3 py-2 bg-page border border-line focus:border-accent focus:ring-2 focus:ring-accent/20 rounded-[6px] text-xs text-ink placeholder-muted/70 focus:outline-none resize-none transition-colors"
          />

          <div className="flex items-center justify-end">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={isSubmitting}
              disabled={!newCommentText.trim()}
            >
              Post Comment
            </Button>
          </div>
        </form>
      </div>

      {/* Comments Feed List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-panel/60 custom-scrollbar">
        {displayedComments.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-center text-muted">
            <div className="text-3xl mb-2">{activeTab === 'active' ? '💭' : '🎉'}</div>
            <p className="text-xs font-medium text-ink">
              {activeTab === 'active'
                ? 'No active discussions yet.'
                : 'No resolved comments.'}
            </p>
            {activeTab === 'active' && (
              <p className="text-[11px] text-muted mt-1">
                Highlight text in the editor to start a discussion!
              </p>
            )}
          </div>
        ) : (
          displayedComments.map((comment) => (
            <CommentCard
              key={comment.id}
              comment={comment}
              currentUserId={currentUserId}
              onReply={onReply}
              onResolve={onResolve}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </aside>
  );
}

export default React.memo(CommentSidebar);
