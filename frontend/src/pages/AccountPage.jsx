import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Masthead from '../components/Masthead.jsx';
import { api } from '../api/client.js';

export default function AccountPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/api/me')
      .then((data) => {
        if (active) setCurrentUser(data.user);
      })
      .catch(() => {
        if (active) setCurrentUser(null);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (mode === 'register' && password.length < 10) {
      setError('Could not create account');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      await api.post(endpoint, { identifier, password });
      navigate('/dashboard', { replace: true });
    } catch {
      setError(mode === 'login' ? 'Invalid credentials' : 'Could not create account');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    setError('');
    try {
      await api.post('/api/auth/logout');
      setCurrentUser(null);
    } catch {
      setError('Could not sign out');
    }
  }

  async function handleDeleteAccount() {
    if (!window.confirm('Delete your account and all saved records permanently?')) {
      return;
    }
    setError('');
    try {
      await api.delete('/api/me');
      setCurrentUser(null);
      navigate('/', { replace: true });
    } catch {
      setError('Could not delete account');
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Masthead />

      <main className="mx-auto max-w-md px-4 py-8 font-sans">
        <div className="border border-stone-300 bg-white p-6">
          <h2 className="font-serif text-2xl font-bold text-stone-900">
            {currentUser ? 'Your Account' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </h2>

          {checkingSession ? (
            <p className="mt-4 text-sm text-stone-600" role="status">
              Checking session...
            </p>
          ) : currentUser ? (
            <div className="mt-4 space-y-4">
              <p className="text-sm text-stone-700">
                Signed in as <strong className="text-stone-900">{currentUser.identifier}</strong>.
              </p>

              <div className="flex flex-col gap-3">
                <Link
                  to="/dashboard"
                  className="inline-flex min-h-11 w-full items-center justify-center bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
                >
                  Open Workspace Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="min-h-11 w-full border border-stone-400 px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100"
                >
                  Sign Out
                </button>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="min-h-11 w-full border border-red-300 px-4 py-2 text-sm font-medium text-red-800 hover:bg-red-50"
                >
                  Delete Account Permanently
                </button>
              </div>
            </div>
          ) : (
            <>
              <div
                role="tablist"
                aria-label="Account mode"
                className="mt-4 grid grid-cols-2 border border-stone-300"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  onClick={() => switchMode('login')}
                  className={`min-h-11 px-3 py-2 text-sm font-medium ${
                    mode === 'login'
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-50 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  onClick={() => switchMode('register')}
                  className={`min-h-11 px-3 py-2 text-sm font-medium ${
                    mode === 'register'
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-50 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="identifier"
                    className="block text-sm font-medium text-stone-800"
                  >
                    Username or email
                  </label>
                  <input
                    id="identifier"
                    name="identifier"
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="mt-1 min-h-11 w-full border border-stone-400 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-stone-800"
                  >
                    Password {mode === 'register' ? '(min 10 characters)' : ''}
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    minLength={mode === 'register' ? 10 : 1}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1 min-h-11 w-full border border-stone-400 px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                  />
                </div>

                {error ? (
                  <p role="alert" className="border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
                    {error}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-11 w-full bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-60"
                >
                  {submitting
                    ? 'Please wait...'
                    : mode === 'login'
                      ? 'Sign In'
                      : 'Create Account'}
                </button>
              </form>
            </>
          )}

          <p className="mt-5 border-t border-stone-200 pt-4 text-xs leading-relaxed text-stone-600">
            Privacy note: Accounts collect only a username or email and password—never your name,
            phone, or location. Evidence image files remain in your browser.{' '}
            <Link to="/privacy" className="font-medium text-stone-900 underline">
              Read full privacy details
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
