interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: Props) {
  return (
    <div className="relative w-full max-w-md">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search for a city..."
        aria-label="Search for a city"
        className="w-full rounded-full border border-slate-700 bg-slate-900/70 px-5 py-3
                   text-base text-slate-100 placeholder-slate-500 shadow-sm outline-none
                   transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/40"
      />
      <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-slate-500">
        ⌕
      </span>
    </div>
  );
}
