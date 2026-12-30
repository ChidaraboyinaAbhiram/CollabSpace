import React, { useState } from 'react';
import Avatar from './ui/Avatar';
import Button from './ui/Button';

function CommentCard({
  comment,
  currentUserId,
  onReply,
  onResolve,
  onDelete
}) {
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const author = comment.author || { name: 'Anonymous', email: 'user@collabspace.com' };
  const replies = comment.replies || [];
  const isAuthor = currentUserId && (author.id === currentUserId || author.userId === currentUserId);

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    setIsSubmitting(true);
    try {
      await onReply(comment.id, replyText.trim());
      setReplyText('');
      setShowReplyInput(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formattedDate = new Date(comment.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className={`p-3.5 rounded-[6px] border transition-colors ${
      comment.resolved
        ? 'bg-panel border-line opacity-80'
        : 'bg-page border-line hover:border-accent/40'
    }`}>
      {/* Anchored Highlight Quote (if any) */}
      {comment.highlightedText && (
        <div className="mb-2.5 px-2.5 py-1.5 bg-highlight/45 border-l-2 border-amber-500 rounded-r-[4px] text-xs text-ink italic truncate">
          "{comment.highlightedText}"
        </div>
      )}

      {/* Author Header & Actions */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <Avatar name={author.name} email={author.email} size="sm" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-ink truncate">{author.name}</div>
            <div className="text-[10px] text-muted">{formattedDate}</div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Resolve / Re-open Toggle */}
          <button
            type="button"
            onClick={() => onResolve(comment.id, !comment.resolved)}
            title={comment.resolved ? 'Re-open thread' : 'Mark as resolved'}
            className={`px-2 py-1 rounded-[6px] text-xs font-medium border transition-colors cursor-pointer flex items-center gap-1 ${
              comment.resolved
                ? 'bg-success-soft border-success/25 text-success hover:bg-success/15'
                : 'bg-panel border-line text-muted hover:text-success hover:border-success/40'
            }`}
          >
            <span>✓</span>
            <span className="text-[10px]">{comment.resolved ? 'Resolved' : 'Resolve'}</span>
          </button>

          {/* Delete Button (Author only) */}
          {isAuthor && (
            <button
              type="button"
              onClick={() => onDelete(comment.id)}
              title="Delete comment"
              aria-label="Delete comment"
              className="p-1 text-muted hover:text-danger hover:bg-danger-soft rounded-[6px] text-xs transition-colors cursor-pointer"
            >
              🗑️
            </button>
          )}
        </div>
      </div>

      {/* Main Comment Body */}
      <p className="text-xs text-ink leading-relaxed break-words mb-2 pl-1">
        {comment.content}
      </p>

      {/* Nested Replies List */}
      {replies.length > 0 && (
        <div className="mt-3 pl-3 border-l-2 border-line space-y-2">
          {replies.map((reply) => (
            <div key={reply.id} className="bg-panel p-2.5 rounded-[6px] border border-line">
              <div className="flex items-center gap-2 mb-1">
                <Avatar name={reply.author?.name} email={reply.author?.email} size="sm" />
                <span className="text-[11px] font-semibold text-ink">{reply.author?.name}</span>
                <span className="text-[10px] text-muted">
                  {new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="text-xs text-ink break-words pl-1">{reply.content}</p>
            </div>
          ))}
        </div>
      )}

      {/* Reply Action Button / Input */}
      {!comment.resolved && (
        <div className="mt-2.5 pt-2 border-t border-line">
          {!showReplyInput ? (
            <button
              type="button"
              onClick={() => setShowReplyInput(true)}
              className="text-[11px] font-semibold text-accent hover:text-accent-hover transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>💬</span>
              <span>Reply</span>
            </button>
          ) : (
            <form onSubmit={handleSendReply} className="space-y-2 animate-fadeIn">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
                rows={2}
                autoFocus
                className="w-full px-2.5 py-1.5 bg-page border border-line focus:border-accent focus:ring-2 focus:ring-accent/20 rounded-[6px] text-xs text-ink placeholder-muted/70 focus:outline-none resize-none"
              />
              <div className="flex items-center justify-end gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowReplyInput(false);
                    setReplyText('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  loading={isSubmitting}
                  disabled={!replyText.trim()}
                >
                  Reply
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

export default React.memo(CommentCard);
