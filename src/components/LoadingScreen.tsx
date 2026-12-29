export function LoadingScreen({ label = 'Loading your tasks…' }: { label?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
        <span>{label}</span>
      </div>
    </div>
  );
}
