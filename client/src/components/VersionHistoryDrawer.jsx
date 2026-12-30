import React, { useState } from 'react';
import Avatar from './ui/Avatar';
import Button from './ui/Button';

function VersionHistoryDrawer({
  isOpen,
  onClose,
  versions = [],
  onCreateSnapshot,
  onRestoreVersion
}) {
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [newSnapshotName, setNewSnapshotName] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  if (!isOpen) return null;

  const handleCaptureSnapshot = async (e) => {
    e.preventDefault();
    setIsCapturing(true);
    try {
      await onCreateSnapshot(newSnapshotName.trim() || undefined);
      setNewSnapshotName('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsCapturing(false);
    }
  };

  const handleRestore = async (version) => {
    if (!window.confirm(`Are you sure you want to restore to "${version.versionName}"? Your current state will be backed up automatically.`)) {
      return;
    }

    setIsRestoring(true);
    try {
      await onRestoreVersion(version.id);
      setSelectedVersion(null);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex bg-ink/40 animate-fadeIn">
      {/* Drawer Overlay Backdrop */}
      <div className="flex-1 cursor-pointer" onClick={onClose}></div>

      {/* Main Version Panel */}
      <div className="w-full max-w-3xl bg-page border-l border-line shadow-panel flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-line flex items-center justify-between bg-panel">
          <div className="flex items-center gap-2.5">
            <span className="text-lg">📜</span>
            <div>
              <h3 className="font-semibold text-base text-ink font-heading leading-tight">Version History</h3>
              <p className="text-xs text-muted">Inspect past revisions and restore point-in-time snapshots</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close version history"
            className="w-8 h-8 rounded-[6px] hover:bg-page border border-transparent hover:border-line text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Create Manual Snapshot Form */}
        <div className="p-4 border-b border-line bg-page">
          <form onSubmit={handleCaptureSnapshot} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newSnapshotName}
              onChange={(e) => setNewSnapshotName(e.target.value)}
              placeholder="Name this version (e.g., 'Final Draft')..."
              className="flex-1 px-3 py-2 bg-page border border-line focus:border-accent focus:ring-2 focus:ring-accent/20 rounded-[6px] text-xs text-ink placeholder-muted/70 focus:outline-none transition-colors"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={isCapturing}
            >
              Capture Snapshot
            </Button>
          </form>
        </div>

        {/* Content Area: Timeline List & Preview Split */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Versions Timeline List */}
          <div className="w-full md:w-72 max-h-56 md:max-h-none border-b md:border-b-0 md:border-r border-line bg-panel overflow-y-auto p-3 space-y-2 custom-scrollbar">
            {versions.length === 0 ? (
              <div className="h-36 md:h-48 flex flex-col items-center justify-center text-center text-muted p-4">
                <div className="text-2xl mb-2">📜</div>
                <p className="text-xs font-semibold text-ink">No versions captured yet.</p>
                <p className="text-[11px] text-muted mt-1">Capture a snapshot above to create your first milestone.</p>
              </div>
            ) : (
              versions.map((ver, idx) => {
                const isSelected = selectedVersion?.id === ver.id;
                const author = ver.createdBy || { name: 'Author', email: 'author@collabspace.com' };
                const formattedTime = new Date(ver.createdAt).toLocaleString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                });

                return (
                  <div
                    key={ver.id}
                    onClick={() => setSelectedVersion(ver)}
                    className={`p-3 rounded-[6px] border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-page border-accent ring-1 ring-accent/30'
                        : 'bg-page border-line hover:border-muted/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="font-semibold text-xs text-ink truncate max-w-[170px]">
                        {ver.versionName || `Version ${versions.length - idx}`}
                      </span>
                      {idx === 0 && (
                        <span className="px-1.5 py-0.5 rounded-[4px] text-[10px] font-semibold bg-accent-soft/70 text-accent border border-accent/20">
                          Latest
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-muted mb-1">
                      <Avatar name={author.name} email={author.email} size="sm" />
                      <span className="truncate">{author.name}</span>
                    </div>

                    <div className="text-[10px] text-muted">{formattedTime}</div>
                  </div>
                );
              })
            )}
          </div>

          {/* Version Snapshot Preview Pane */}
          <div className="flex-1 flex flex-col bg-page p-5 overflow-y-auto custom-scrollbar">
            {selectedVersion ? (
              <div className="flex-1 flex flex-col space-y-4">
                {/* Preview Banner */}
                <div className="p-3 bg-panel border border-line rounded-[6px] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-ink">
                      Previewing: {selectedVersion.versionName}
                    </div>
                    <div className="text-[11px] text-muted">
                      Captured on {new Date(selectedVersion.createdAt).toLocaleString()}
                    </div>
                  </div>

                  <Button
                    variant="success"
                    size="sm"
                    loading={isRestoring}
                    onClick={() => handleRestore(selectedVersion)}
                    icon="↺"
                  >
                    Restore This Version
                  </Button>
                </div>

                {/* Read-Only Content Canvas */}
                <div className="flex-1 p-6 bg-page border border-line rounded-[6px] min-h-[360px]">
                  <h2 className="text-xl font-semibold font-heading text-ink mb-4 pb-3 border-b border-line">
                    {selectedVersion.title}
                  </h2>
                  {selectedVersion.content ? (
                    <div
                      className="version-preview"
                      dangerouslySetInnerHTML={{ __html: selectedVersion.content }}
                    />
                  ) : (
                    <p className="text-sm text-muted italic">This version snapshot was empty.</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-muted p-8">
                <div className="text-3xl mb-3">👁️</div>
                <h4 className="text-base font-semibold font-heading text-ink mb-1">Select a Version to Preview</h4>
                <p className="text-xs text-muted max-w-xs">
                  Click on any historical snapshot in the timeline to inspect its content and restore it.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default React.memo(VersionHistoryDrawer);
