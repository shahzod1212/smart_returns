import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getWarehouseReturn, gradeReturn } from '../api/endpoints.js';
import { getErrorMessage } from '../api/client.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { ErrorBox, LoadingSpinner } from '../components/Feedback.jsx';
import GradeButtons from '../components/GradeButtons.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useToast } from '../components/Toast.jsx';
import useLoad from '../utils/useLoad.js';
import { GRADE_LABEL, REASON_LABEL } from '../utils/constants.js';
import { formatDateTime } from '../utils/format.js';

export default function WarehouseInspectPage() {
  const { id } = useParams();
  const toast = useToast();
  const { data, loading, error, reload } = useLoad(() => getWarehouseReturn(id), [id]);
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const gradable = data.status === 'AWAITING_INSPECTION' && !data.grade;

  const confirmGrade = async () => {
    setBusy(true);
    try {
      const response = await gradeReturn(id, { grade: selected, note: note.trim() || null });
      setResult(response);
      toast.success(response.message);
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

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to="/warehouse/queue" className="text-sm text-brand-700 underline">
            Back to the queue
          </Link>
          <h1 className="mt-2">Inspect {data.returnNumber}</h1>
        </div>
        <StatusBadge status={data.status} />
      </div>

      <section className="card p-5">
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate2">Product</dt>
            <dd className="font-medium">{data.productName}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate2">Brand / category / size</dt>
            <dd className="font-medium">
              {data.brand} / {data.category} / {data.size}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate2">Customer reason</dt>
            <dd className="font-medium">{REASON_LABEL[data.reason] || data.reason}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate2">Received</dt>
            <dd className="font-medium">{formatDateTime(data.receivedAt)}</dd>
          </div>
          {data.note && (
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate2">Customer note</dt>
              <dd>{data.note}</dd>
            </div>
          )}
        </dl>
      </section>

      {result && (
        <div className="rounded-md border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900" role="status">
          {result.message}
        </div>
      )}

      {gradable ? (
        <section className="card space-y-4 p-5">
          <h2>Choose one grade</h2>
          <GradeButtons onSelect={setSelected} disabled={busy} />
          <div>
            <label htmlFor="grade-note" className="mb-1 block text-sm font-medium">
              Inspection note (optional)
            </label>
            <textarea id="grade-note" rows={2} maxLength={500} className="input" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
        </section>
      ) : (
        <section className="card p-5">
          <h2>Grade recorded</h2>
          {data.grade ? (
            <p className="mt-2 text-sm">
              Graded <span className="font-semibold">{GRADE_LABEL[data.grade]}</span> on {formatDateTime(data.gradedAt)}.
              {data.gradeNote ? ` Note: ${data.gradeNote}` : ''}
            </p>
          ) : (
            <p className="mt-2 text-sm text-slate2">This return cannot be graded while its status is {data.status}.</p>
          )}
        </section>
      )}

      <ConfirmDialog
        open={Boolean(selected)}
        title={`Grade this item as ${selected ? GRADE_LABEL[selected] : ''}?`}
        message="Each return receives exactly one grade. You cannot change it afterwards."
        confirmLabel="Save grade"
        onConfirm={confirmGrade}
        onCancel={() => setSelected(null)}
        busy={busy}
      />
    </div>
  );
}
