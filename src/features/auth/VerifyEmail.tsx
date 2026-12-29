import { useState } from 'react';
import { sendEmailVerification, signOut } from 'firebase/auth';
import { MailCheck } from 'lucide-react';
import { requireAuth } from '../../lib/firebase';
import { useAuth } from './AuthProvider';

export function VerifyEmail() {
  const { user } = useAuth();
  const [message, setMessage] = useState<string | null>(null);

  if (!user) return null;

  async function resend() {
    if (!user) return;
    await sendEmailVerification(user);
    setMessage('Verification email sent.');
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <MailCheck className="mx-auto text-brand-600" size={40} />
        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Verify your email</h1>
        <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">
          We sent a verification link to <strong>{user.email}</strong>. Open it before signing in so
          only the two invited email addresses can access your workspace.
        </p>
        {message && <p className="mt-4 text-sm text-emerald-600">{message}</p>}
        <button
          type="button"
          onClick={resend}
          className="mt-6 w-full rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white"
        >
          Resend verification email
        </button>
        <button
          type="button"
          onClick={() => signOut(requireAuth())}
          className="mt-3 w-full rounded-xl px-4 py-3 font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Back to sign in
        </button>
      </section>
    </main>
  );
}
