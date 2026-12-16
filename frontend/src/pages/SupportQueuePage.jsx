import { useState } from 'react';
import { getSupportQueue, releaseRefund } from '../api/endpoints.js';
import { getErrorMessage } from '../api/client.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import DataTable from '../components/DataTable.jsx';
import { ErrorBox, LoadingSpinner } from '../components/Feedback.jsx';
import { useToast } from '../components/Toast.jsx';
import useLoad from '../utils/useLoad.js';
import { GRADE_LABEL } from '../utils/constants.js';
import { formatDateTime } from '../utils/format.js';

export default function SupportQueuePage() {
  const toast = useToast();
  const { data, loading, error, reload } = useLoad(getSupportQueue, []);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const confirmRelease = async () => {
    setBusy(true);
    try {
      const result = await releaseRefund(selected.returnId);
      toast.success(result.message);
      setSelected(null);
      await reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setSelected(null);
      await reload();
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    { key: 'returnNumber', header: 'Return', sortable: true, render: (row) => <span className="font-medium">{row.returnNumber}</span> },
    { key: 'customerName', header: 'Customer', sortable: true },
    { key: 'productName', header: 'Product' },
    { key: 'grade', header: 'Grade', render: (row) => GRADE_LABEL[row.grade] || '-' },
    { key: 'review', header: 'Review', render: (row) => row.flagged ? <span className="font-semibold text-rose-700">Damaged exception</span> : <span className="text-slate-600">Inspection complete</span> },
    { key: 'gradedAt', header: 'Graded', sortable: true, render: (row) => formatDateTime(row.gradedAt) },
    { key: 'note', header: 'Warehouse note', render: (row) => row.note || '-' },
    {
      key: 'action',
      header: '',
      render: (row) => (
        <button type="button" className="btn-primary" onClick={() => setSelected(row)}>
          Release refund
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1>Support queue</h1>
        <p className="mt-1 text-sm text-slate2">Review the warehouse result, then release each post-inspection refund once.</p>
      </div>
      <DataTable columns={columns} rows={data} rowKey={(row) => row.returnId} emptyText="No refunds are waiting for Support." />
      <ConfirmDialog
        open={Boolean(selected)}
        title="Release this refund?"
        message={selected ? `${selected.returnNumber} · ${GRADE_LABEL[selected.grade] || 'Inspection complete'}. This action is recorded and cannot be repeated.` : ''}
        confirmLabel="Release refund"
        onConfirm={confirmRelease}
        onCancel={() => setSelected(null)}
        busy={busy}
      />
    </div>
  );
}
