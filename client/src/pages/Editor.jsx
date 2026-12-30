import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

import { DocumentProvider, useDocument } from '../context/DocumentContext';
import { getSocket } from '../services/socket.service';
import * as commentService from '../services/comment.service';
import * as versionService from '../services/version.service';

import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import ShareModal from '../components/ShareModal';
import CursorOverlay from '../components/CursorOverlay';
import TypingIndicator from '../components/TypingIndicator';
import CommentSidebar from '../components/CommentSidebar';
import VersionHistoryDrawer from '../components/VersionHistoryDrawer';

function EditorInner() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    document: doc,
    title,
    icon,
    content,
    saveStatus,
    loading,
    error,
    updateTitle,
    updateIcon,
    updateContent,
    saveNow,
    addCollaborator,
    updateCollaboratorRole,
    removeCollaborator
  } = useDocument();

  const [showIconPicker, setShowIconPicker] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isCommentSidebarOpen, setIsCommentSidebarOpen] = useState(false);
  const [isVersionDrawerOpen, setIsVersionDrawerOpen] = useState(false);

  // Presence & Cursors
  const [activeUsers, setActiveUsers] = useState([]);
  const [remoteCursors, setRemoteCursors] = useState({});
  const [typingUsers, setTypingUsers] = useState([]);

  // Comments & Highlights
  const [comments, setComments] = useState([]);
  const [floatingTooltip, setFloatingTooltip] = useState(null);
  const [pendingHighlight, setPendingHighlight] = useState(null);

  // Version History
  const [versions, setVersions] = useState([]);

  const quillRef = useRef(null);
  const socketRef = useRef(null);
  const typingTimerRef = useRef(null);

  const availableIcons = ['📄', '📝', '💡', '🚀', '📊', '🎯', '💻', '📚', '⚡', '🛠️', '✨', '🔥'];

  // 1. Fetch Comments & Version History
  useEffect(() => {
    if (!id) return;

    commentService
      .getComments(id)
      .then(setComments)
      .catch((err) => console.warn('Failed to fetch comments:', err.message));

    versionService
      .getVersions(id)
      .then(setVersions)
      .catch((err) => console.warn('Failed to fetch versions:', err.message));
  }, [id]);

  // 2. Socket Lifecycle: Presence, Deltas, Cursors, Typing, Comments & Version Sync
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !id) return;
    socketRef.current = socket;

    socket.emit('join-document', id);

    const handlePresence = (usersList) => setActiveUsers(usersList);

    const handleReceiveChanges = (delta) => {
      if (quillRef.current) {
        const editor = quillRef.current.getEditor();
        editor.updateContents(delta);
      }
    };

    const handleUserJoined = (user) => {
      setActiveUsers((prev) => {
        if (prev.some((u) => u.id === user.id)) return prev;
        return [...prev, user];
      });
    };

    const handleUserLeft = ({ userId }) => {
      setActiveUsers((prev) => prev.filter((u) => u.id !== userId));
      setRemoteCursors((prev) => {
        const updated = { ...prev };
        delete updated[userId];
        return updated;
      });
      setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
    };

    const handleRemoteCursor = ({ userId, range, user }) => {
      setRemoteCursors((prev) => ({
        ...prev,
        [userId]: { range, user }
      }));
    };

    const handleRemoveCursor = ({ userId }) => {
      setRemoteCursors((prev) => {
        const updated = { ...prev };
        delete updated[userId];
        return updated;
      });
    };

    const handleUserTyping = ({ userId, name }) => {
      setTypingUsers((prev) => {
        if (prev.some((u) => u.userId === userId)) return prev;
        return [...prev, { userId, name }];
      });
    };

    const handleUserStopTyping = ({ userId }) => {
      setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
    };

    // Real-Time Comments
    const handleCommentAdded = (newComment) => {
      setComments((prev) => {
        if (newComment.parentId) {
          return prev.map((parent) => {
            if (parent.id === newComment.parentId) {
              const existingReplies = parent.replies || [];
              if (existingReplies.some((r) => r.id === newComment.id)) return parent;
              return { ...parent, replies: [...existingReplies, newComment] };
            }
            return parent;
          });
        }
        if (prev.some((c) => c.id === newComment.id)) return prev;
        return [newComment, ...prev];
      });
    };

    const handleCommentResolved = ({ commentId, resolved }) => {
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? { ...c, resolved } : c))
      );
    };

    const handleCommentDeleted = ({ commentId }) => {
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    };

    // Real-Time Version & Document Restoration
    const handleVersionCreated = (version) => {
      setVersions((prev) => [version, ...prev]);
    };

    const handleDocumentRestored = (restoredDoc) => {
      updateTitle(restoredDoc.title);
      updateContent(restoredDoc.content || '');
      if (quillRef.current) {
        const editor = quillRef.current.getEditor();
        editor.setText('');
        editor.clipboard.dangerouslyPasteHTML(0, restoredDoc.content || '');
      }
    };

    socket.on('document-presence', handlePresence);
    socket.on('receive-changes', handleReceiveChanges);
    socket.on('user-joined', handleUserJoined);
    socket.on('user-left', handleUserLeft);
    socket.on('remote-cursor-update', handleRemoteCursor);
    socket.on('remove-cursor', handleRemoveCursor);
    socket.on('user-typing', handleUserTyping);
    socket.on('user-stop-typing', handleUserStopTyping);
    socket.on('comment-added', handleCommentAdded);
    socket.on('comment-resolved', handleCommentResolved);
    socket.on('comment-deleted', handleCommentDeleted);
    socket.on('version-created', handleVersionCreated);
    socket.on('document-restored', handleDocumentRestored);

    return () => {
      socket.emit('leave-document', id);
      socket.off('document-presence', handlePresence);
      socket.off('receive-changes', handleReceiveChanges);
      socket.off('user-joined', handleUserJoined);
      socket.off('user-left', handleUserLeft);
      socket.off('remote-cursor-update', handleRemoteCursor);
      socket.off('remove-cursor', handleRemoveCursor);
      socket.off('user-typing', handleUserTyping);
      socket.off('user-stop-typing', handleUserStopTyping);
      socket.off('comment-added', handleCommentAdded);
      socket.off('comment-resolved', handleCommentResolved);
      socket.off('comment-deleted', handleCommentDeleted);
      socket.off('version-created', handleVersionCreated);
      socket.off('document-restored', handleDocumentRestored);
    };
  }, [id, updateTitle, updateContent]);

  // 3. Quill Text-Change & Selection-Change (with Highlight Tooltip)
  useEffect(() => {
    if (!quillRef.current) return;
    const editor = quillRef.current.getEditor();

    const handleTextChange = (delta, oldDelta, source) => {
      if (source !== 'user') return;

      if (socketRef.current && id) {
        socketRef.current.emit('send-changes', { documentId: id, delta });
        socketRef.current.emit('user-typing', { documentId: id });

        if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
        typingTimerRef.current = setTimeout(() => {
          if (socketRef.current && id) {
            socketRef.current.emit('user-stop-typing', { documentId: id });
          }
        }, 2000);
      }
    };

    const handleSelectionChange = (range, oldRange, source) => {
      if (source !== 'user' || !range) {
        setFloatingTooltip(null);
        return;
      }

      if (socketRef.current && id) {
        socketRef.current.emit('cursor-move', { documentId: id, range });
      }

      if (range.length > 0) {
        const text = editor.getText(range.index, range.length).trim();
        if (text) {
          const bounds = editor.getBounds(range.index, range.length);
          if (bounds) {
            setFloatingTooltip({
              top: bounds.top - 36,
              left: bounds.left + bounds.width / 2,
              text,
              range
            });
            return;
          }
        }
      }

      setFloatingTooltip(null);
    };

    editor.on('text-change', handleTextChange);
    editor.on('selection-change', handleSelectionChange);

    return () => {
      editor.off('text-change', handleTextChange);
      editor.off('selection-change', handleSelectionChange);
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
  }, [id]);

  // 4. Comment Actions
  const handleAddComment = async (commentData) => {
    const created = await commentService.createComment(id, commentData);
    setComments((prev) => {
      if (created.parentId) {
        return prev.map((p) =>
          p.id === created.parentId
            ? { ...p, replies: [...(p.replies || []), created] }
            : p
        );
      }
      return [created, ...prev];
    });

    if (socketRef.current) {
      socketRef.current.emit('new-comment', { documentId: id, comment: created });
    }
  };

  const handleReplyComment = async (parentId, text) => {
    const reply = await commentService.createComment(id, {
      content: text,
      parentId
    });

    setComments((prev) =>
      prev.map((p) =>
        p.id === parentId
          ? { ...p, replies: [...(p.replies || []), reply] }
          : p
      )
    );

    if (socketRef.current) {
      socketRef.current.emit('new-comment', { documentId: id, comment: reply });
    }
  };

  const handleResolveComment = async (commentId, resolved) => {
    await commentService.resolveComment(id, commentId, resolved);
    setComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, resolved } : c))
    );

    if (socketRef.current) {
      socketRef.current.emit('resolve-comment', {
        documentId: id,
        commentId,
        resolved
      });
    }
  };

  const handleDeleteComment = async (commentId) => {
    await commentService.deleteComment(id, commentId);
    setComments((prev) => prev.filter((c) => c.id !== commentId));

    if (socketRef.current) {
      socketRef.current.emit('delete-comment', { documentId: id, commentId });
    }
  };

  // 5. Version History Actions
  const handleCreateSnapshot = async (versionName) => {
    const created = await versionService.createVersion(id, versionName);
    setVersions((prev) => [created, ...prev]);

    if (socketRef.current) {
      socketRef.current.emit('version-created', { documentId: id, version: created });
    }
  };

  const handleRestoreVersion = async (versionId) => {
    const res = await versionService.restoreVersion(id, versionId);
    if (res.document) {
      updateTitle(res.document.title);
      updateContent(res.document.content || '');
      if (quillRef.current) {
        const editor = quillRef.current.getEditor();
        editor.setText('');
        editor.clipboard.dangerouslyPasteHTML(0, res.document.content || '');
      }

      if (socketRef.current) {
        socketRef.current.emit('restore-document', {
          documentId: id,
          document: res.document
        });
      }

      // Refresh versions to include pre-restore backup
      const updatedVersions = await versionService.getVersions(id);
      setVersions(updatedVersions);
    }
  };

  // Keyboard shortcut for manual save (Ctrl+S / Cmd+S)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveNow();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [saveNow]);

  const calculateStats = () => {
    const textOnly = content ? content.replace(/<[^>]*>/g, '').trim() : '';
    const chars = textOnly.length;
    const words = textOnly ? textOnly.split(/\s+/).filter(Boolean).length : 0;
    return { words, chars };
  };

  const { words } = calculateStats();
  const activeCommentsCount = comments.filter((c) => !c.resolved).length;

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['blockquote', 'code-block'],
      ['link'],
      ['clean']
    ]
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-page flex flex-col items-center justify-center text-muted gap-3 font-body">
        <div className="w-10 h-10 border-4 border-line border-t-accent rounded-full animate-spin"></div>
        <span className="text-sm font-medium">Connecting to live workspace...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-page flex flex-col items-center justify-center p-4 font-body">
        <div className="max-w-md w-full bg-page border border-danger/30 rounded-[6px] p-8 text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold font-heading text-ink mb-2">Failed to Open Document</h2>
          <p className="text-muted text-sm mb-6">{error}</p>
          <Link
            to="/dashboard"
            className="inline-block px-5 py-2.5 bg-accent hover:bg-accent-hover text-white text-sm font-semibold rounded-[6px] transition-colors"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const owner = doc?.owner || { name: 'Owner', email: 'owner@collabspace.com' };

  return (
    <div className="min-h-screen bg-page text-ink flex flex-col font-body">
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-panel border-b border-line px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Back & Title Edit */}
        <div className="flex items-center gap-2.5 flex-1 min-w-[200px] max-w-2xl">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            title="Back to Dashboard"
            className="px-2.5 py-1.5 bg-page hover:bg-panel border border-line rounded-[6px] text-muted hover:text-ink text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <span>←</span>
            <span className="hidden sm:inline">Dashboard</span>
          </button>

          {/* Icon Selector */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowIconPicker(!showIconPicker)}
              title="Change icon"
              className="w-9 h-9 rounded-[6px] bg-page border border-line hover:border-accent text-lg flex items-center justify-center transition-colors cursor-pointer"
            >
              {icon}
            </button>

            {showIconPicker && (
              <div className="absolute left-0 top-11 z-30 p-2 bg-page border border-line rounded-[6px] shadow-panel flex flex-wrap gap-1.5 w-48 animate-fadeIn">
                {availableIcons.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => {
                      updateIcon(ic);
                      setShowIconPicker(false);
                    }}
                    className="w-8 h-8 rounded-[6px] hover:bg-panel text-base flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {ic}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Editable Title */}
          <input
            type="text"
            value={title}
            onChange={(e) => updateTitle(e.target.value)}
            placeholder="Untitled Document"
            className="flex-1 min-w-0 px-2.5 py-1.5 bg-transparent hover:bg-page focus:bg-page border border-transparent focus:border-accent rounded-[6px] font-semibold font-heading text-lg text-ink placeholder-muted/70 focus:outline-none transition-colors"
          />
        </div>

        {/* Right: Presence Avatars, Comments, History, Save Status, Share */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Active Online Users Avatars Stack */}
          <div className="hidden lg:flex items-center -space-x-2 mr-1">
            <div className="relative" title={`${owner.name} (Owner)`}>
              <Avatar name={owner.name} email={owner.email} size="sm" />
              <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-success ring-2 ring-panel animate-pulse"></span>
            </div>

            {activeUsers.map((u) => (
              <div key={u.id} className="relative" title={`${u.name || u.email} (Online)`}>
                <Avatar name={u.name || 'User'} email={u.email} size="sm" />
                <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-success ring-2 ring-panel"></span>
              </div>
            ))}
          </div>

          {/* Word Counter */}
          <div className="hidden md:flex items-center text-xs text-muted bg-page border border-line px-2.5 py-1.5 rounded-[6px] font-mono">
            <span>{words} words</span>
          </div>

          {/* Version History Button */}
          <button
            type="button"
            onClick={() => setIsVersionDrawerOpen(true)}
            title="View Version History"
            className="px-2.5 py-1.5 bg-page hover:bg-panel border border-line rounded-[6px] text-ink text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>📜</span>
            <span className="hidden sm:inline">History</span>
            {versions.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-[4px] bg-panel text-muted text-[10px] font-mono">
                {versions.length}
              </span>
            )}
          </button>

          {/* Comments Toggle Button */}
          <button
            type="button"
            onClick={() => setIsCommentSidebarOpen(!isCommentSidebarOpen)}
            title="Toggle Comments"
            className={`px-2.5 py-1.5 rounded-[6px] border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              isCommentSidebarOpen
                ? 'bg-accent border-accent text-white'
                : 'bg-page hover:bg-panel border-line text-ink'
            }`}
          >
            <span>💬</span>
            <span className="hidden sm:inline">Comments</span>
            {activeCommentsCount > 0 && (
              <span className={`px-1.5 py-0.5 rounded-[4px] text-[10px] font-bold ${
                isCommentSidebarOpen ? 'bg-page text-accent' : 'bg-highlight/70 text-ink'
              }`}>
                {activeCommentsCount}
              </span>
            )}
          </button>

          {/* Live Status Pill */}
          <div className="hidden sm:flex items-center">
            {saveStatus === 'saving' && <Badge variant="primary" dot>Saving...</Badge>}
            {saveStatus === 'saved' && <Badge variant="success">✓ Live Sync</Badge>}
            {saveStatus === 'unsaved' && <Badge variant="warning" dot>Unsaved...</Badge>}
            {saveStatus === 'error' && <Badge variant="danger">⚠️ Save failed</Badge>}
          </div>

          {/* Share Button */}
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsShareModalOpen(true)}
            icon="👥"
          >
            <span className="hidden sm:inline">Share</span>
          </Button>
        </div>
      </header>

      {/* Main Rich Text Editor Canvas */}
      <main className="flex-1 flex flex-col items-center px-4 sm:px-8 py-6 sm:py-10 bg-page relative">
        <div className="max-w-4xl w-full bg-page border border-line rounded-[6px] p-5 sm:p-10 flex-1 flex flex-col min-h-[720px] relative">
          {/* Multi-User Cursor Overlay */}
          <CursorOverlay cursors={remoteCursors} quillRef={quillRef} />

          {/* Floating Highlight "Add Comment" Button */}
          {floatingTooltip && (
            <button
              type="button"
              onClick={() => {
                setPendingHighlight({
                  text: floatingTooltip.text,
                  range: floatingTooltip.range
                });
                setIsCommentSidebarOpen(true);
                setFloatingTooltip(null);
              }}
              style={{
                top: `${floatingTooltip.top}px`,
                left: `${floatingTooltip.left}px`,
                transform: 'translateX(-50%)'
              }}
              className="absolute z-30 px-3 py-1 bg-accent hover:bg-accent-hover text-white text-xs font-semibold rounded-[6px] shadow-soft flex items-center gap-1.5 transition-colors cursor-pointer animate-fadeIn"
            >
              <span>💬</span>
              <span>Comment</span>
            </button>
          )}

          {/* Quill Editor */}
          <ReactQuill
            ref={quillRef}
            theme="snow"
            value={content}
            onChange={updateContent}
            modules={modules}
            placeholder="Start writing your collaborative document here..."
            className="collabspace-editor flex-1 flex flex-col"
          />
        </div>

        {/* Live Floating Typing Indicator */}
        <TypingIndicator typingUsers={typingUsers} />
      </main>

      {/* Version History Drawer */}
      <VersionHistoryDrawer
        isOpen={isVersionDrawerOpen}
        onClose={() => setIsVersionDrawerOpen(false)}
        versions={versions}
        onCreateSnapshot={handleCreateSnapshot}
        onRestoreVersion={handleRestoreVersion}
      />

      {/* Comments Sidebar Panel */}
      <CommentSidebar
        isOpen={isCommentSidebarOpen}
        onClose={() => setIsCommentSidebarOpen(false)}
        comments={comments}
        currentUserId={doc?.ownerId}
        onAddComment={handleAddComment}
        onReply={handleReplyComment}
        onResolve={handleResolveComment}
        onDelete={handleDeleteComment}
        pendingHighlight={pendingHighlight}
        onClearPendingHighlight={() => setPendingHighlight(null)}
      />

      {/* Share Modal Dialog */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        document={doc}
        onShare={addCollaborator}
        onUpdateRole={updateCollaboratorRole}
        onRemoveCollaborator={removeCollaborator}
      />
    </div>
  );
}

function Editor() {
  const { id } = useParams();
  return (
    <DocumentProvider documentId={id}>
      <EditorInner />
    </DocumentProvider>
  );
}

export default Editor;
