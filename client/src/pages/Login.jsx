import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!email || !password) {
      setFormError('Please enter both email and password.');
      return;
    }

    try {
      setIsSubmitting(true);
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setFormError(err.message || 'Invalid credentials');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-page text-ink grid grid-cols-1 lg:grid-cols-2 font-body">
      {/* Left Editorial Column */}
      <div className="bg-panel border-b lg:border-b-0 lg:border-r border-line flex flex-col justify-between p-8 sm:p-12 lg:p-16">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[6px] bg-accent flex items-center justify-center font-bold text-white text-sm">
            CS
          </div>
          <span className="font-heading font-semibold text-lg text-ink tracking-tight">
            CollabSpace
          </span>
        </div>

        <div className="my-10 lg:my-0 max-w-md">
          <h1 className="text-3xl sm:text-4xl font-semibold font-heading text-ink leading-tight">
            Clear, collaborative writing for teams.
          </h1>
          <p className="text-muted text-base mt-4 leading-relaxed">
            Draft specs, meeting notes, and shared documents together with live cursors, threaded comments, and point-in-time version history.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-ink">
            <li className="flex items-center gap-2.5">
              <span className="w-5 h-5 rounded-[4px] bg-highlight/60 text-ink flex items-center justify-center text-xs font-bold">✓</span>
              <span>Real-time editing &amp; presence indicators</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-5 h-5 rounded-[4px] bg-highlight/60 text-ink flex items-center justify-center text-xs font-bold">✓</span>
              <span>Anchored highlight comments &amp; replies</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-5 h-5 rounded-[4px] bg-highlight/60 text-ink flex items-center justify-center text-xs font-bold">✓</span>
              <span>Instant snapshots and one-click restore</span>
            </li>
          </ul>
        </div>

        <p className="hidden lg:block text-xs text-muted">
          CollabSpace Workspace
        </p>
      </div>

      {/* Right Form Column */}
      <div className="bg-page flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-semibold font-heading text-ink">
              Welcome Back
            </h2>
            <p className="text-muted text-sm mt-1.5">
              Log in to your CollabSpace workspace
            </p>
          </div>

          {formError && (
            <div className="mb-6 p-3.5 bg-danger-soft border border-danger/30 rounded-[6px] text-danger text-sm flex items-center gap-2">
              <span>⚠️</span>
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@collabspace.com"
                className="w-full px-3.5 py-2.5 bg-page border border-line rounded-[6px] text-sm text-ink placeholder-muted/70 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors"
                required
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 bg-page border border-line rounded-[6px] text-sm text-ink placeholder-muted/70 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-accent hover:bg-accent-hover disabled:opacity-50 text-white text-sm font-semibold rounded-[6px] transition-colors flex justify-center items-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
                  <span>Signing In...</span>
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-muted">
            Don't have an account?{' '}
            <Link to="/register" className="text-accent hover:text-accent-hover font-semibold transition-colors">
              Create one now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
