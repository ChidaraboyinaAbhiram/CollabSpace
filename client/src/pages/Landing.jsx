import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';

const FEATURES = [
  {
    icon: '⚡',
    title: 'Live editing',
    description: 'Type together in a clean rich-text editor with changes synced instantly across every open window.'
  },
  {
    icon: '🖱️',
    title: 'Live cursors',
    description: 'See where teammates are writing with labeled, high-contrast cursors and active typing indicators.'
  },
  {
    icon: '💬',
    title: 'Comments',
    description: 'Highlight any passage to start a threaded review, reply in context, and resolve discussions when done.'
  },
  {
    icon: '📜',
    title: 'Version history',
    description: 'Capture named snapshots at any milestone, preview past drafts side by side, and restore safely.'
  },
  {
    icon: '🔐',
    title: 'Role-based sharing',
    description: 'Keep documents private or invite collaborators by email with clear editor and viewer permissions.'
  },
  {
    icon: '☁️',
    title: 'Autosave',
    description: 'Edits save automatically in the background with live sync status indicators and quick manual save.'
  }
];

const STEPS = [
  {
    step: '01',
    title: 'Create',
    description: 'Start a fresh document from your dashboard with a title, icon, and distraction-free white page.'
  },
  {
    step: '02',
    title: 'Invite',
    description: 'Share the document link by email and choose whether each teammate can edit or view.'
  },
  {
    step: '03',
    title: 'Write together',
    description: 'Draft in real time, leave anchored comments, and save version snapshots as your document evolves.'
  }
];

function Landing() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner message="Loading CollabSpace..." />;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-page text-ink flex flex-col font-body">
      {/* Navbar */}
      <header className="sticky top-0 z-20 bg-panel border-b border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-[6px] bg-accent flex items-center justify-center font-bold text-white text-sm">
              CS
            </div>
            <span className="font-semibold font-heading text-ink text-lg tracking-tight">
              CollabSpace
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">Get started</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-14">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-semibold font-heading text-ink leading-[1.12] tracking-tight">
              Write together, in real time
            </h1>
            <p className="mt-5 text-base sm:text-lg text-muted max-w-xl mx-auto leading-relaxed">
              A calm, collaborative document editor with live cursors, anchored comments, and reliable version history.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link to="/register">
                <Button variant="primary" size="lg">Get started</Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" size="lg">Log in</Button>
              </Link>
            </div>
          </div>

          {/* Simple HTML/CSS Editor Preview with Two Cursors */}
          <div className="mt-12 sm:mt-16 max-w-4xl mx-auto border border-line rounded-[6px] bg-page shadow-panel overflow-hidden">
            {/* Mock Editor Header */}
            <div className="px-4 py-2.5 bg-panel border-b border-line flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-base" aria-hidden="true">🚀</span>
                <span className="font-heading font-semibold text-sm text-ink truncate">
                  Product Roadmap Q1 2027
                </span>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <div className="flex items-center -space-x-2" aria-hidden="true">
                  <Avatar name="Maya Lin" size="sm" showTooltip={false} />
                  <Avatar name="Noah Patel" size="sm" showTooltip={false} />
                </div>
                <Badge variant="success">✓ Live Sync</Badge>
              </div>
            </div>

            {/* Mock Formatting Toolbar */}
            <div className="px-4 py-2 bg-page border-b border-line flex items-center gap-3 text-xs text-muted select-none overflow-x-auto overflow-y-hidden" aria-hidden="true">
              <span className="font-medium text-ink">Heading 2 ▾</span>
              <span className="h-3.5 w-px bg-line shrink-0"></span>
              <span className="font-bold text-ink">B</span>
              <span className="italic">I</span>
              <span className="underline">U</span>
              <span className="line-through">S</span>
              <span className="h-3.5 w-px bg-line shrink-0"></span>
              <span>• List</span>
              <span>1. List</span>
              <span>❝ Quote</span>
              <span className="font-mono">&lt;/&gt;</span>
            </div>

            {/* Mock Paper Page Content with Two Live Cursors */}
            <div className="p-6 sm:p-10 space-y-5 text-left" aria-hidden="true">
              <h2 className="font-heading font-semibold text-xl sm:text-2xl text-ink">
                Quarterly Focus Areas
              </h2>

              <p className="text-sm sm:text-base text-ink leading-relaxed">
                This quarter prioritizes editor reliability, faster onboarding, and clearer review workflows so distributed teams can move from{' '}
                <span className="relative inline-block">
                  <span>rough notes</span>
                  <span className="absolute -top-5 left-full -translate-x-1 px-1.5 py-0.5 rounded-[4px] bg-accent text-white text-[10px] font-semibold whitespace-nowrap leading-none">
                    Maya
                  </span>
                  <span className="inline-block w-0.5 h-4 bg-accent align-middle ml-0.5"></span>
                </span>{' '}
                to finalized specs in one shared document.
              </p>

              <ul className="space-y-2.5 pl-5 list-disc text-sm sm:text-base text-ink">
                <li>
                  <strong className="font-semibold">Clear review threads:</strong>{' '}
                  <span className="bg-highlight/55 px-1 rounded-[4px]">
                    Anchor feedback directly to the exact line
                  </span>{' '}
                  you are discussing.
                </li>
                <li>
                  <strong className="font-semibold">Safe version checkpoints:</strong>{' '}
                  Capture milestones before sharing updates and restore any snapshot in one click.{' '}
                  <span className="relative inline-block">
                    <span className="inline-block w-0.5 h-4 align-middle" style={{ backgroundColor: '#1D4ED8' }}></span>
                    <span
                      className="absolute -top-5 left-0 px-1.5 py-0.5 rounded-[4px] text-white text-[10px] font-semibold whitespace-nowrap leading-none"
                      style={{ backgroundColor: '#1D4ED8' }}
                    >
                      Noah
                    </span>
                  </span>
                </li>
              </ul>

              <blockquote className="border-l-[3px] border-accent bg-panel px-4 py-2.5 rounded-r-[4px] text-sm text-muted italic">
                Great collaborative tools stay quiet so teams can focus on clear writing.
              </blockquote>
            </div>
          </div>
        </section>

        {/* Six Features */}
        <section className="bg-panel border-y border-line py-16 sm:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-10">
              <h2 className="text-2xl sm:text-3xl font-semibold font-heading text-ink">
                Everything a writing team needs
              </h2>
              <p className="text-muted text-sm sm:text-base mt-2">
                Built around a focused editorial canvas without clutter.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="bg-page border border-line rounded-[6px] p-5"
                >
                  <div className="w-9 h-9 rounded-[6px] bg-panel border border-line flex items-center justify-center text-base mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="font-heading font-semibold text-base text-ink mb-1.5">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-semibold font-heading text-ink">
              How it works
            </h2>
            <p className="text-muted text-sm sm:text-base mt-2">
              Go from blank page to shared draft in three straightforward steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="border border-line rounded-[6px] bg-page p-6"
              >
                <span className="inline-block text-xs font-semibold font-mono text-accent bg-panel border border-line px-2 py-1 rounded-[4px] mb-4">
                  {item.step}
                </span>
                <h3 className="font-heading font-semibold text-lg text-ink mb-1.5">
                  {item.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="mt-14 p-8 border border-line rounded-[6px] bg-panel flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-heading font-semibold text-xl text-ink">
                Ready to start writing?
              </h3>
              <p className="text-sm text-muted mt-1">
                Create an account to open your first shared document.
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <Link to="/login">
                <Button variant="secondary" size="md">Log in</Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="md">Get started</Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-line bg-page">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
          <div className="flex items-center gap-2">
            <span className="font-heading font-semibold text-ink">CollabSpace</span>
            <span>·</span>
            <span>Real-time collaborative document editor</span>
          </div>
          <a
            href="https://github.com/ChidaraboyinaAbhiram"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:text-accent-hover font-semibold transition-colors"
          >
            github.com/ChidaraboyinaAbhiram
          </a>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
