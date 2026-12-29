import { useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  GithubAuthProvider,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import { Github, ListTodo, Mail } from 'lucide-react';
import { requireAuth } from '../../lib/firebase';

function errorMessage(error: unknown) {
  const code = (error as { code?: string }).code;
  const messages: Record<string, string> = {
    'auth/invalid-credential': 'That email or password is incorrect.',
    'auth/email-already-in-use': 'An account already uses that email.',
    'auth/weak-password': 'Use a password with at least six characters.',
    'auth/popup-closed-by-user': 'The GitHub sign-in window was closed.'
  };
  return (code && messages[code]) || 'We could not sign you in. Please try again.';
}

export function AuthScreen() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      if (mode === 'signup') {
        const credential = await createUserWithEmailAndPassword(requireAuth(), normalizedEmail, password);
        await sendEmailVerification(credential.user);
        await signOut(requireAuth());
        setMessage('Check your inbox to verify your email, then sign in.');
      } else {
        await signInWithEmailAndPassword(requireAuth(), normalizedEmail, password);
      }
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGithub() {
    setBusy(true);
    setError(null);
    try {
      await signInWithPopup(requireAuth(), new GithubAuthProvider());
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
      <section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
            <ListTodo size={24} />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Doozy Tasks</h1>
            <p className="text-sm text-slate-500">Tasks, together.</p>
          </div>
        </div>
        <div className="mt-8 flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setMode('signin')}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium ${mode === 'signin' ? 'bg-white shadow-sm dark:bg-slate-700' : 'text-slate-500'}`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium ${mode === 'signup' ? 'bg-white shadow-sm dark:bg-slate-700' : 'text-slate-500'}`}
          >
            Create account
          </button>
        </div>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Email
            <span className="mt-1 flex items-center gap-2 rounded-xl border border-slate-300 px-3 focus-within:border-brand-500 dark:border-slate-700">
              <Mail size={18} className="text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full bg-transparent py-3 outline-none"
                placeholder="you@example.com"
                autoComplete="email"
              />
            </span>
          </label>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Password
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 outline-none focus:border-brand-500 dark:border-slate-700"
              placeholder="At least 6 characters"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            />
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {message && <p className="text-sm text-emerald-600">{message}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-slate-400">
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
          or
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
        </div>
        <button
          type="button"
          onClick={signInWithGithub}
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Github size={19} />
          Continue with GitHub
        </button>
      </section>
    </main>
  );
}
