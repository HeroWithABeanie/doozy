export function FirebaseSetup() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
      <section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Setup required</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">Connect Firebase</h1>
        <p className="mt-4 leading-7 text-slate-600 dark:text-slate-300">
          Copy <code>.env.example</code> to <code>.env</code> and add the web app configuration from
          your Firebase project. Then restart the development server or add the same values as
          GitHub Actions secrets for deployment.
        </p>
        <ol className="mt-6 list-decimal space-y-2 pl-5 text-slate-600 dark:text-slate-300">
          <li>Create a Firebase project and register a web app.</li>
          <li>Enable Email/Password and GitHub authentication.</li>
          <li>Create a Cloud Firestore database.</li>
          <li>Deploy <code>firestore.rules</code> and add your GitHub Pages domain to authorized domains.</li>
        </ol>
      </section>
    </main>
  );
}
