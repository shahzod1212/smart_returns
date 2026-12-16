import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getReturn, simulateDropOff } from '../api/endpoints.js';
import { getErrorMessage } from '../api/client.js';
import { ErrorBox, LoadingSpinner } from '../components/Feedback.jsx';
import LabelCard from '../components/LabelCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import StatusTimeline from '../components/StatusTimeline.jsx';
import { useToast } from '../components/Toast.jsx';
import useLoad from '../utils/useLoad.js';
import { GRADE_LABEL, HANDLING_LABEL, REASON_LABEL } from '../utils/constants.js';
import { formatDateTime, formatMoney } from '../utils/format.js';

export default function ReturnDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const { data, loading, error, status, reload } = useLoad(() => getReturn(id), [id]);
  const [busy, setBusy] = useState(false);

  if (loading) return <LoadingSpinner />;
  if (status === 403) {
    return (
      <div className="card mx-auto mt-6 max-w-lg px-6 py-10 text-center">
        <h1>Access denied</h1>
        <p className="mt-2 text-sm text-slate2">{error}</p>
        <Link to="/returns" className="btn-primary mt-6">
          Back to my returns
        </Link>
      </div>
    );
  }
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const handleDropOff = async () => {
    setBusy(true);
    try {
      await simulateDropOff(id);
      toast.success('Carrier drop-off simulated. The parcel is now in transit.');
      await reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to="/returns" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-800 transition hover:text-teal-950">
            <span aria-hidden="true">&larr;</span> My returns
          </Link>
          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-teal-800">Return details</p>
          <h1 className="mt-1 font-serif text-4xl font-medium text-slate-950 sm:text-5xl">{data.returnNumber}</h1>
          <p className="mt-2 text-sm text-slate-500">
            {data.productName} &middot; {data.brand} &middot; {data.category} &middot; Size {data.size}
          </p>
        </div>
        <StatusBadge status={data.status} />
      </div>

      {data.inSupportQueue && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-relaxed text-amber-900" role="status">
          Your return was flagged during inspection and is waiting for Support review before the refund can be released.
        </div>
      )}
      {data.grade === 'REFURBISH' && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-relaxed text-amber-900" role="status">
          The item needs refurbishment and is held outside sale. Support will review the inspection before releasing the refund.
        </div>
      )}

      <LabelCard returnNumber={data.returnNumber} labelCode={data.labelCode} trackingNumber={data.trackingNumber} issuedAt={data.requestDate} />

      {data.status === 'LABEL_ISSUED' && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50 to-white p-5 shadow-sm">
          <div>
            <p className="font-bold text-slate-900">Ready for carrier drop-off</p>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">This demo has no live carrier connection. Use this step to simulate the first carrier scan.</p>
          </div>
          <button type="button" className="btn-primary w-full sm:w-auto" onClick={handleDropOff} disabled={busy}>
            {busy ? 'Updating...' : 'Simulate carrier drop-off'}
          </button>
        </section>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="card p-5 sm:p-6 lg:col-span-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-800">At a glance</p>
          <h2 className="mt-1 text-xl">Return information</h2>
          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl bg-[#f7f7f2] p-3.5">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Reason</dt>
              <dd className="mt-1 font-semibold text-slate-900">{REASON_LABEL[data.reason] || data.reason}</dd>
            </div>
            <div className="rounded-xl bg-[#f7f7f2] p-3.5">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Handling</dt>
              <dd className="mt-1 font-semibold text-slate-900">{HANDLING_LABEL[data.handlingMode] || data.handlingMode}</dd>
            </div>
            <div className="rounded-xl bg-[#f7f7f2] p-3.5">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Order</dt>
              <dd className="mt-1 font-semibold text-slate-900">{data.orderNumber}</dd>
            </div>
            <div className="rounded-xl bg-[#f7f7f2] p-3.5">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Requested</dt>
              <dd className="mt-1 font-semibold text-slate-900">{formatDateTime(data.requestDate)}</dd>
            </div>
            <div className="rounded-xl bg-[#f7f7f2] p-3.5">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Dropped off</dt>
              <dd className="mt-1 font-semibold text-slate-900">{formatDateTime(data.droppedOffAt)}</dd>
            </div>
            <div className="rounded-xl bg-[#f7f7f2] p-3.5">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Received by warehouse</dt>
              <dd className="mt-1 font-semibold text-slate-900">{formatDateTime(data.receivedAt)}</dd>
            </div>
            <div className="rounded-xl bg-[#f7f7f2] p-3.5">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Inspection grade</dt>
              <dd className="mt-1 font-semibold text-slate-900">{data.grade ? GRADE_LABEL[data.grade] : 'Not graded yet'}</dd>
            </div>
            <div className="rounded-xl bg-[#f7f7f2] p-3.5">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Refund</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {data.refund
                  ? `${formatMoney(data.refund.amount)} on ${formatDateTime(data.refund.refundDate)}`
                  : data.status === 'REFUND_PENDING'
                    ? 'Awaiting Support release after inspection'
                    : 'Held until inspection is complete'}
              </dd>
            </div>
            {data.note && (
              <div className="rounded-xl border border-teal-100 bg-teal-50/60 p-3.5 sm:col-span-2">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-teal-800">Your note</dt>
                <dd className="mt-1 text-slate-700">{data.note}</dd>
              </div>
            )}
          </dl>
        </section>

        <section className="card p-5 sm:p-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-800">Progress</p>
          <h2 className="mt-1 text-xl">Status history</h2>
          <div className="mt-4">
            <StatusTimeline history={data.history} />
          </div>
        </section>
      </div>
    </div>
  );
}
