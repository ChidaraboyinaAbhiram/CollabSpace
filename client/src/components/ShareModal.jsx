import React, { useState } from 'react';
import Modal from './ui/Modal';
import Input from './ui/Input';
import Button from './ui/Button';
import Badge from './ui/Badge';
import Avatar from './ui/Avatar';

function ShareModal({
  isOpen,
  onClose,
  document,
  onShare,
  onUpdateRole,
  onRemoveCollaborator
}) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('EDITOR');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleShareSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    try {
      setLoading(true);
      setError(null);
      await onShare(email.trim(), role);
      setEmail('');
    } catch (err) {
      setError(err.message || 'Failed to share document');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!document) return null;

  const collaborators = document.collaborators || [];
  const owner = document.owner || { name: 'Owner', email: 'owner@collabspace.com' };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Share Document"
      subtitle={`Manage permissions and collaboration for "${document.title || 'Untitled'}"`}
      maxWidth="max-w-lg"
    >
      {/* Invite Form */}
      <form onSubmit={handleShareSubmit} className="space-y-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-2.5 items-end">
          <div className="flex-1 w-full">
            <Input
              label="Invite Teammate by Email"
              placeholder="e.g. sarah@collabspace.com"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={error}
              required
            />
          </div>

          <div className="w-full sm:w-auto">
            <label className="block text-xs font-semibold text-ink mb-1.5 uppercase tracking-wider">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full sm:w-auto bg-page border border-line rounded-[6px] px-3 py-2.5 text-sm text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors"
            >
              <option value="EDITOR">Can Edit</option>
              <option value="VIEWER">Can View</option>
            </select>
          </div>

          <Button
            type="submit"
            variant="primary"
            loading={loading}
            className="w-full sm:w-auto"
          >
            Invite
          </Button>
        </div>
      </form>

      {/* Collaborators List */}
      <div className="border-t border-line pt-4 mb-6">
        <h4 className="text-xs font-semibold font-body text-muted uppercase tracking-wider mb-3">
          People with Access
        </h4>

        <div className="space-y-2 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
          {/* Document Owner */}
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-[6px] bg-panel border border-line">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar name={owner.name} email={owner.email} size="md" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink flex items-center gap-1.5 truncate">
                  <span className="truncate">{owner.name}</span>
                  <span className="text-xs font-normal text-muted">(You)</span>
                </p>
                <p className="text-xs text-muted truncate">{owner.email}</p>
              </div>
            </div>
            <Badge variant="primary">Owner</Badge>
          </div>

          {/* Invited Collaborators */}
          {collaborators.map((collab) => (
            <div
              key={collab.id || collab.userId}
              className="flex items-center justify-between gap-2 p-2.5 rounded-[6px] bg-page border border-line hover:bg-panel transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Avatar
                  name={collab.user?.name || 'Collaborator'}
                  email={collab.user?.email}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">
                    {collab.user?.name || collab.user?.email || 'Collaborator'}
                  </p>
                  <p className="text-xs text-muted truncate">{collab.user?.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={collab.role}
                  onChange={(e) => onUpdateRole(collab.userId, e.target.value)}
                  className="bg-page border border-line rounded-[6px] px-2.5 py-1 text-xs text-ink focus:outline-none focus:border-accent"
                >
                  <option value="EDITOR">Can Edit</option>
                  <option value="VIEWER">Can View</option>
                </select>

                <button
                  type="button"
                  onClick={() => onRemoveCollaborator(collab.userId)}
                  title="Remove Access"
                  aria-label="Remove Access"
                  className="w-7 h-7 rounded-[6px] bg-danger-soft hover:bg-danger text-danger hover:text-white border border-danger/25 flex items-center justify-center text-xs transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Copy Link Footer */}
      <div className="border-t border-line pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-muted flex items-center gap-1.5">
          <span>🔗</span>
          <span>Anyone with the link and permissions can access</span>
        </div>

        <Button
          variant={copied ? 'success' : 'secondary'}
          size="sm"
          onClick={handleCopyLink}
          icon={copied ? '✓' : '📋'}
        >
          {copied ? 'Link Copied!' : 'Copy Link'}
        </Button>
      </div>
    </Modal>
  );
}

export default ShareModal;
