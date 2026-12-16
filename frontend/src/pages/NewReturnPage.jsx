import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createReturn, getOrders } from '../api/endpoints.js';
import { getErrorMessage } from '../api/client.js';
import { ErrorBox, LoadingSpinner } from '../components/Feedback.jsx';
import ReasonRadioGroup from '../components/ReasonRadioGroup.jsx';
import { useToast } from '../components/Toast.jsx';
import useLoad from '../utils/useLoad.js';
import { formatDate, formatMoney } from '../utils/format.js';

export default function NewReturnPage() {
  const { orderItemId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data, loading, error, reload } = useLoad(getOrders, []);
  const [reason, setReason] = useState(null);
  const [note, setNote] = useState('');
  const [validation, setValidation] = useState('');
  const [blocked, setBlocked] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  let order = null;
  let item = null;
  data.forEach((candidate) => {
    candidate.items.forEach((entry) => {
      if (String(entry.orderItemId) === String(orderItemId)) {
        order = candidate;
        item = entry;
      }
    });
  });

  if (!item) {
    return <ErrorBox message="This order item was not found in your orders." />;
  }

  if (!item.withinWindow) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <Link to="/orders" className="text-sm font-semibold text-teal-700 hover:text-teal-900">
          &larr; Back to my orders
        </Link>
        <section className="card overflow-hidden">
          <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-5 sm:px-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">Return unavailable</p>
            <h1 className="mt-1">This item cannot be returned</h1>
            <p className="mt-2 text-sm text-slate-500">{item.productName} · {item.brand} · Size {item.size}</p>
          </div>
          <div className="flex items-start gap-3 p-5 sm:p-6" role="status">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-800" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 8v4m0 4h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <div>
              <p className="font-semibold text-slate-900">This item is not eligible for a return.</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {item.windowEndsOn
                  ? `The return window ended on ${formatDate(item.windowEndsOn)}.`
                  : 'This item has not been delivered yet, so it cannot be returned.'}
              </p>
            </div>
          </div>
          <div className="border-t border-slate-100 px-5 py-4 sm:px-6">
            <Link to="/orders" className="btn-secondary w-full sm:w-auto">Back to my orders</Link>
          </div>
        </section>
      </div>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setValidation('');
    setBlocked('');
    if (!reason) {
      setValidation('Please select one return reason.');
      return;
    }
    setBusy(true);
    try {
      const created = await createReturn({ orderItemId: item.orderItemId, reason, note: note.trim() || null });
      toast.success(`Return ${created.returnNumber} created. Your label is ready.`);
      navigate(`/returns/${created.returnId}`);
    } catch (err) {
      setBlocked(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link to="/orders" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-800 transition hover:text-teal-950">
          <span aria-hidden="true">&larr;</span> My orders
        </Link>
        <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-teal-800">Self-service return</p>
        <h1 className="mt-1 font-serif text-4xl font-medium text-slate-950 sm:text-5xl">Let's make this easy.</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Choose what wasn’t quite right and we’ll prepare your return label.</p>
      </div>

      <section className="card overflow-hidden">
        <div className="flex flex-col gap-4 bg-gradient-to-r from-slate-950 via-slate-900 to-teal-950 p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/10 text-teal-200" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="m8 4 4 2 4-2 4 3-2 4-2-1v10H8V10l-2 1-2-4 4-3Z" strokeLinejoin="round" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="truncate text-lg font-bold">{item.productName}</p>
              <p className="mt-1 text-xs font-medium text-teal-200">{item.brand} <span className="px-1 text-white/40">&middot;</span> {item.category}</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-5 border-t border-white/10 pt-3 text-xs sm:border-0 sm:pt-0 sm:text-right">
            <div>
              <p className="text-slate-400">Order {order.orderNumber}</p>
              <p className="mt-1 text-slate-300">Delivered {formatDate(order.deliveredDate)}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/10 px-3 py-2">
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-300">Size {item.size}</p>
              <p className="mt-0.5 text-sm font-bold text-white">{formatMoney(item.unitPrice)}</p>
            </div>
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="card space-y-6 p-5 sm:p-7" noValidate>
        <ReasonRadioGroup value={reason} onChange={setReason} disabled={busy} />
        {validation && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800" role="alert">
            {validation}
          </p>
        )}
        <div>
          <label htmlFor="note" className="mb-2 block text-sm font-bold text-slate-800">
            Anything else we should know? <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea id="note" rows={3} maxLength={500} className="input" placeholder="Add a note for our warehouse team" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        {blocked && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-4 text-sm text-rose-900" role="alert">
            <p className="font-bold">We couldn’t create this return</p>
            <p className="mt-1 leading-relaxed">{blocked}</p>
          </div>
        )}
        <button type="submit" className="btn-primary w-full sm:w-auto" disabled={busy}>
          {busy ? 'Submitting...' : 'Submit return request'}
          {!busy && <span aria-hidden="true">&rarr;</span>}
        </button>
      </form>
    </div>
  );
}
