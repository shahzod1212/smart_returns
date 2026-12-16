export default function ChartCard({ title, subtitle, children }) {
  return (
    <section className="card p-5">
      <h2 className="text-base">{title}</h2>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      <div className="mt-4 h-64">{children}</div>
    </section>
  );
}
