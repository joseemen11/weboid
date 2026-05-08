interface ResultRowProps {
  label: string;
  value: string;
  mono?: boolean;
}

export function ResultRow({ label, value, mono = false }: ResultRowProps) {
  return (
    <div className="grid gap-2 border-b border-slate-200/80 py-3 last:border-b-0 sm:grid-cols-[150px_1fr] sm:gap-4">
      <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
        {label}
      </span>
      <span
        className={
          mono
            ? "break-all font-mono text-sm text-slate-900"
            : "break-words text-sm text-slate-900"
        }
      >
        {value}
      </span>
    </div>
  );
}
