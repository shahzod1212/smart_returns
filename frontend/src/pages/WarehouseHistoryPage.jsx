import { getWarehouseHistory } from '../api/endpoints.js';
import DataTable from '../components/DataTable.jsx';
import { ErrorBox, LoadingSpinner } from '../components/Feedback.jsx';
import useLoad from '../utils/useLoad.js';
import { GRADE_LABEL } from '../utils/constants.js';
import { formatDateTime, formatHours } from '../utils/format.js';

export default function WarehouseHistoryPage() {
  const { data, loading, error, reload } = useLoad(getWarehouseHistory, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const columns = [
    { key: 'returnNumber', header: 'Return', sortable: true, render: (row) => <span className="font-medium">{row.returnNumber}</span> },
    { key: 'productName', header: 'Product', render: (row) => `${row.productName} (${row.size})` },
    { key: 'grade', header: 'Grade', sortable: true, render: (row) => GRADE_LABEL[row.grade] || row.grade },
    { key: 'gradedAt', header: 'Graded', sortable: true, render: (row) => formatDateTime(row.gradedAt) },
    { key: 'hoursToGrade', header: 'Time to grade', sortable: true, render: (row) => formatHours(row.hoursToGrade) },
    { key: 'note', header: 'Note', render: (row) => row.note || '-' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1>Grading history</h1>
        <p className="mt-1 text-sm text-slate2">Every graded return with the time between receiving and grading.</p>
      </div>
      <DataTable columns={columns} rows={data} rowKey={(row) => row.returnId} emptyText="No returns have been graded yet." />
    </div>
  );
}
