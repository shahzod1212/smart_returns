import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getHandling, getKpis, getSizeFitTop, getTrend, getWeeklyReport } from '../api/endpoints.js';
import ChartCard from '../components/ChartCard.jsx';
import DataTable from '../components/DataTable.jsx';
import { ErrorBox, LoadingSpinner } from '../components/Feedback.jsx';
import KpiCard from '../components/KpiCard.jsx';
import useLoad from '../utils/useLoad.js';
import { HANDLING_LABEL, REASON_LABEL } from '../utils/constants.js';
import { formatHours, formatPercent } from '../utils/format.js';

const PIE_COLORS = ['#0f766e', '#cbd5e1'];

function groupCount(rows, keyFn) {
  const totals = new Map();
  rows.forEach((row) => {
    const key = keyFn(row);
    totals.set(key, (totals.get(key) || 0) + row.count);
  });
  return Array.from(totals, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

export default function WeeklyReportPage() {
  const [period, setPeriod] = useState('7d');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const { data, loading, error, reload } = useLoad(
    () => Promise.all([getWeeklyReport(period), getKpis(period), getTrend(5), getSizeFitTop(period, 5), getHandling(period)]),
    [period],
  );

  const rows = data ? data[0] : [];

  const byReason = useMemo(() => groupCount(rows, (row) => REASON_LABEL[row.reason] || row.reason), [rows]);
  const byBrand = useMemo(() => groupCount(rows, (row) => row.brand), [rows]);
  const brands = useMemo(() => Array.from(new Set(rows.map((row) => row.brand))).sort(), [rows]);
  const categories = useMemo(() => Array.from(new Set(rows.map((row) => row.category))).sort(), [rows]);
  const filtered = useMemo(
    () =>
      rows.filter(
        (row) => (brandFilter === 'ALL' || row.brand === brandFilter) && (categoryFilter === 'ALL' || row.category === categoryFilter),
      ),
    [rows, brandFilter, categoryFilter],
  );

  if (loading && !data) return <LoadingSpinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const [, kpis, trend, topSizeFit, handling] = data;
  const periodLabel = period === '7d' ? 'the last 7 days' : 'the last 30 days';
  const top = topSizeFit[0];

  const topChart = topSizeFit.map((item) => ({ name: `${item.brand} ${item.category} ${item.size}`, value: item.count }));
  const handlingChart = handling.map((item) => ({ name: HANDLING_LABEL[item.mode] || item.mode, value: item.count }));

  const columns = [
    { key: 'reason', header: 'Reason', sortable: true, render: (row) => REASON_LABEL[row.reason] || row.reason },
    { key: 'brand', header: 'Brand', sortable: true },
    { key: 'category', header: 'Category', sortable: true },
    { key: 'size', header: 'Size', sortable: true },
    { key: 'count', header: 'Returns', sortable: true, render: (row) => <span className="font-semibold">{row.count}</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-teal-700">Merchandising workspace</p>
          <h1>Weekly return report</h1>
          <p className="mt-2 text-sm text-slate-500">Return counts by reason, brand, category and size for {periodLabel}.</p>
        </div>
        <div className="flex gap-2" role="group" aria-label="Report period">
          <button type="button" className={period === '7d' ? 'btn-primary' : 'btn-secondary'} onClick={() => setPeriod('7d')}>
            Last 7 days
          </button>
          <button type="button" className={period === '30d' ? 'btn-primary' : 'btn-secondary'} onClick={() => setPeriod('30d')}>
            Last 30 days
          </button>
        </div>
      </div>

      {top ? (
        <section className="relative overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50 via-white to-emerald-50 p-5 shadow-sm sm:p-6">
          <span className="absolute -right-8 -top-14 h-44 w-44 rounded-full border-[24px] border-teal-100/70" aria-hidden="true" />
          <p className="relative text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Where to act first</p>
          <p className="relative mt-2 text-xl font-bold tracking-tight text-slate-950">
            {top.brand} {top.category}, size {top.size}
          </p>
          <p className="relative mt-1 max-w-3xl text-sm leading-6 text-slate-600">
            {top.count} size or fit returns in {periodLabel}, {top.tooSmallCount} of them marked too small. Review this size chart and fit guidance first.
          </p>
        </section>
      ) : (
        <section className="card p-5 text-sm text-slate2">No size or fit returns in {periodLabel}.</section>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          label="Order return rate"
          value={formatPercent(kpis.orderReturnRate)}
          formula="Returned delivered orders / delivered orders"
          note={`${kpis.returnedOrders} of ${kpis.totalOrders} delivered orders`}
        />
        <KpiCard
          label="Size/fit return share"
          value={formatPercent(kpis.sizeFitShare)}
          formula="Size or fit returns / all returns"
          note={`${kpis.sizeFitReturns} of ${kpis.totalReturns} returns`}
        />
        <KpiCard
          label="Self-service rate"
          value={formatPercent(kpis.selfServiceRate)}
          formula="Self-service returns / all returns"
        />
        <KpiCard
          label="Median time to grade"
          value={formatHours(kpis.medianTimeToGradeHours)}
          formula="Median of grading time minus received time"
          note={`${kpis.gradedCount} graded returns`}
        />
        <KpiCard
          label="Resellable restock rate"
          value={formatPercent(kpis.resellableRestockRate)}
          formula="Resellable items returned to inventory / resellable grades"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Returns by reason" subtitle={`Total in ${periodLabel}`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byReason}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" name="Returns" fill="#0F766E" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top 5 size and fit combinations" subtitle="Brand, category and size with the most size or fit returns">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topChart} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" name="Returns" fill="#1B2430" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Returns by brand" subtitle={`Total in ${periodLabel}`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byBrand}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" name="Returns" fill="#64748B" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Self-service vs support-assisted" subtitle={`Returns in ${periodLabel}`}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={handlingChart} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                {handlingChart.map((entry, index) => (
                  <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Weekly return rate" subtitle="Returned delivered orders / delivered orders by delivery week; recent cohorts are provisional">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trend}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis unit="%" domain={[0, 50]} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(value) => `${value}%`} />
            <ReferenceArea y1={30} y2={35} fill="#F59E0B" fillOpacity={0.15} />
            <ReferenceLine y={12} stroke="#0F766E" strokeDasharray="5 5" label={{ value: 'Target 12%', fontSize: 11, position: 'insideTopRight' }} />
            <Line type="monotone" dataKey="rate" name="Return rate" stroke="#1B2430" strokeWidth={2} dot />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
      <p className="-mt-4 text-xs leading-relaxed text-slate-500">
        Return-rate cohorts use delivery dates. Recent deliveries may still be within the return window, so treat their rates as incomplete.
        The 30-35% baseline and 12% target are planning assumptions from Reports 1-2, not measured historical results.
      </p>

      <section className="space-y-4">
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">Detailed breakdown</p>
            <h2 className="mt-1">Returns by reason, brand, category and size</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <div>
              <label htmlFor="brand-filter" className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Brand
              </label>
              <select id="brand-filter" className="input min-w-0 sm:w-40" value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)}>
                <option value="ALL">All brands</option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="category-filter" className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Category
              </label>
              <select id="category-filter" className="input min-w-0 sm:w-40" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                <option value="ALL">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(row) => `${row.reason}-${row.brand}-${row.category}-${row.size}`}
          emptyText="No returns match these filters."
          highlightFirst
        />
      </section>

      <p className="text-xs text-slate2">Demo data: generated test records, not real customer data.</p>
    </div>
  );
}
