export function LoadingState() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3 py-16 text-slate-400">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-700 border-t-sky-400" />
      <p className="text-sm">Fetching the forecast…</p>
    </div>
  );
}
