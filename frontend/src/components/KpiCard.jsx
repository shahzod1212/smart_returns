export default function KpiCard({ label, value, formula, note }) {
  return (
    <div className="card relative overflow-hidden p-5" title={formula}>
      <span className="absolute right-0 top-0 h-16 w-16 rounded-bl-full bg-teal-50" aria-hidden="true" />
      <p className="relative text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="relative mt-2 text-3xl font-bold tracking-tight text-slate-950">{value}</p>
      {note && <p className="relative mt-1 text-xs text-slate-500">{note}</p>}
      {formula && <p className="relative mt-3 border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-400">{formula}</p>}
    </div>
  );
}
