import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchDocuments, createDocument, deleteDocument } from '../services/document.service';
import DocumentCard from '../components/DocumentCard';
import CreateDocModal from '../components/CreateDocModal';
import DeleteDocModal from '../components/DeleteDocModal';
import Avatar from '../components/ui/Avatar';

function Dashboard() {
  const { user, logout } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedDocToDelete, setSelectedDocToDelete] = useState(null);

  const navItems = [
    { id: 'all', label: 'All Documents' },
    { id: 'recent', label: 'Recent' },
    { id: 'shared', label: 'Shared with Me' },
    { id: 'favorites', label: 'Starred' }
  ];

  // Load user documents on mount
  const loadDocuments = async () => {
    try {
      setLoading(true);
      setError(null);
      const docs = await fetchDocuments();
      setDocuments(docs);
    } catch (err) {
      console.error('Error loading documents:', err);
      setError(err.message || 'Failed to fetch documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  // Handle document creation
  const handleCreateDocument = async (title, icon) => {
    const newDoc = await createDocument(title, icon);
    setDocuments((prev) => [newDoc, ...prev]);
  };

  // Handle document deletion
  const handleDeleteDocument = async (docId) => {
    await deleteDocument(docId);
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
  };

  // Filter documents by search query
  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = (doc.title || '')
      .toLowerCase()
      .includes(searchQuery.toLowerCase().trim());
    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-page text-ink flex flex-col font-body">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 bg-panel border-b border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-[6px] bg-accent flex items-center justify-center font-bold text-white text-sm">
              CS
            </div>
            <span className="font-semibold font-heading text-ink text-lg tracking-tight hidden sm:inline">
              CollabSpace
            </span>
          </div>

          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-xs pointer-events-none">
              🔍
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search documents..."
              className="w-full pl-9 pr-8 py-2 bg-page border border-line rounded-[6px] text-sm text-ink placeholder-muted/70 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink text-xs cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Right Actions & User */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="px-3 sm:px-4 py-2 bg-accent hover:bg-accent-hover text-white text-sm font-semibold rounded-[6px] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span className="leading-none">+</span>
              <span className="hidden sm:inline">New Document</span>
            </button>

            <div className="hidden md:flex items-center gap-2 pl-2 border-l border-line">
              <Avatar name={user?.name || 'User'} email={user?.email} size="sm" />
              <div className="max-w-[140px] truncate text-xs font-medium text-ink">
                {user?.name}
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              title="Log Out"
              className="px-2.5 py-2 text-xs font-semibold text-muted hover:text-danger hover:bg-danger-soft border border-transparent hover:border-danger/20 rounded-[6px] transition-colors cursor-pointer"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Heading & Total Count */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold font-heading text-ink">
              Documents
            </h1>
            <p className="text-muted text-sm mt-1">
              Welcome back, {user?.name || 'Collaborator'}. Manage your collaborative workspaces.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-semibold text-muted bg-panel border border-line px-3 py-1.5 rounded-[6px] self-start sm:self-auto">
            <span>Total Documents:</span>
            <span className="text-accent font-bold">{documents.length}</span>
          </div>
        </div>

        {/* Filter Tabs */}
        <nav
          aria-label="Document filters"
          className="flex items-center gap-1 border-b border-line mb-6 overflow-x-auto overflow-y-hidden"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-accent text-accent'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-danger-soft border border-danger/30 rounded-[6px] text-danger text-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={loadDocuments}
              className="text-xs font-semibold bg-page border border-danger/30 hover:bg-danger hover:text-white px-3 py-1.5 rounded-[6px] transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-muted">
            <div className="w-10 h-10 border-4 border-line border-t-accent rounded-full animate-spin"></div>
            <span className="text-sm">Loading your workspaces...</span>
          </div>
        ) : filteredDocuments.length === 0 ? (
          /* Empty State */
          <div className="py-16 bg-panel border border-dashed border-line rounded-[6px] flex flex-col items-center justify-center text-center p-6">
            <div className="w-12 h-12 rounded-[6px] bg-page border border-line flex items-center justify-center text-2xl mb-4">
              📝
            </div>
            <h3 className="text-lg font-semibold font-heading text-ink mb-1">
              {searchQuery ? 'No matching documents found' : 'No documents yet'}
            </h3>
            <p className="text-muted text-sm max-w-sm mb-6">
              {searchQuery
                ? `No document titles matching "${searchQuery}". Try a different search keyword.`
                : 'Get started by creating your first collaborative workspace document.'}
            </p>
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="px-4 py-2 bg-accent hover:bg-accent-hover text-white text-sm font-semibold rounded-[6px] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span>+</span>
              <span>Create New Document</span>
            </button>
          </div>
        ) : (
          /* Documents List */
          <div className="bg-page border border-line rounded-[6px] overflow-hidden">
            {filteredDocuments.map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                onRequestDelete={(d) => setSelectedDocToDelete(d)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      <CreateDocModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateDocument}
      />

      <DeleteDocModal
        doc={selectedDocToDelete}
        isOpen={!!selectedDocToDelete}
        onClose={() => setSelectedDocToDelete(null)}
        onConfirmDelete={handleDeleteDocument}
      />
    </div>
  );
}

export default Dashboard;
