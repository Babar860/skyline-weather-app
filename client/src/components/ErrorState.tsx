interface Props {
  message: string;
}

export function ErrorState({ message }: Props) {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-2 rounded-2xl border border-red-900/40 bg-red-950/30 px-6 py-8 text-center">
      <span className="text-2xl">⚠️</span>
      <p className="text-sm text-red-300">{message}</p>
    </div>
  );
}
