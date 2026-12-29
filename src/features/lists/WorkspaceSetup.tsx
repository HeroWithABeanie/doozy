import { useState, type FormEvent } from 'react';
import { Users } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { createSharedWorkspace } from './listService';

export function WorkspaceSetup() {
  const { user } = useAuth();
  const [name, setName] = useState('Our tasks');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!user) return;
    setBusy(true);
    setError(null);
    try {
      await createSharedWorkspace(name, partnerEmail, user);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'We could not create the workspace.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Users className="text-brand-600" size={36} />
        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Create your shared workspace</h1>
        <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">
          Pair your verified sign-in email with your partner’s email. They can create their account
          later and will get access as soon as they verify that address.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Workspace name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 outline-none focus:border-brand-500 dark:border-slate-700"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Partner’s email
            <input
              type="email"
              required
              value={partnerEmail}
              onChange={(event) => setPartnerEmail(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 outline-none focus:border-brand-500 dark:border-slate-700"
              placeholder="partner@example.com"
            />
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {busy ? 'Creating…' : 'Create workspace'}
          </button>
        </form>
      </section>
    </main>
  );
}
