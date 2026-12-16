import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getReturns } from '../api/endpoints.js';
import DataTable from '../components/DataTable.jsx';
import { EmptyState, ErrorBox, LoadingSpinner } from '../components/Feedback.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import useLoad from '../utils/useLoad.js';
import { REASON_LABEL, STATUS_LABEL, STATUS_OPTIONS } from '../utils/constants.js';
import { formatDateTime } from '../utils/format.js';

export default function ReturnsPage() {
  const { data, loading, error, reload } = useLoad(getReturns, []);
  const [filter, setFilter] = useState('ALL');

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const rows = filter === 'ALL' ? data : data.filter((row) => row.status === filter);

  const columns = [
    { key: 'returnNumber', header: 'Return', sortable: true, render: (row) => <span className="font-medium">{row.returnNumber}</span> },
    { key: 'productName', header: 'Item', render: (row) => `${row.productName} (${row.size})` },
    { key: 'reason', header: 'Reason', render: (row) => REASON_LABEL[row.reason] || row.reason },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'requestDate', header: 'Requested', sortable: true, render: (row) => formatDateTime(row.requestDate) },
    {
      key: 'view',
      header: '',
      render: (row) => (
        <Link to={`/returns/${row.returnId}`} className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800 transition hover:bg-teal-100">
          View details <span aria-hidden="true">&rarr;</span>
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-teal-700">Your account</p>
          <h1>My returns</h1>
          <p className="mt-2 text-sm text-slate-500">Follow each item from request through to its final update.</p>
        </div>
        <div className="w-full sm:w-auto">
          <label htmlFor="status-filter" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
            Filter by status
          </label>
          <select id="status-filter" className="input w-full sm:w-52" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="ALL">All statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABEL[status]}
              </option>
            ))}
          </select>
        </div>
      </div>
      {data.length === 0 ? (
        <EmptyState
          title="You have no returns yet"
          text="Start a return from one of your orders."
          action={
            <Link to="/orders" className="btn-primary">
              Go to my orders
            </Link>
          }
        />
      ) : (
        <DataTable columns={columns} rows={rows} rowKey={(row) => row.returnId} emptyText="No returns have this status." />
      )}
    </div>
  );
}
