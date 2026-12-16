import { Link } from 'react-router-dom';
import { getOrders } from '../api/endpoints.js';
import { EmptyState, ErrorBox, LoadingSpinner } from '../components/Feedback.jsx';
import useLoad from '../utils/useLoad.js';
import { formatDate, formatMoney } from '../utils/format.js';

export default function OrdersPage() {
  const { data, loading, error, reload } = useLoad(getOrders, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  return (
    <div className="space-y-5">
      <div className="pb-1">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-teal-700">Your account</p>
        <h1>My orders</h1>
        <p className="mt-2 text-sm text-slate-500">Choose the item you want to return. Each item can have one open return.</p>
      </div>
      {data.length === 0 ? (
        <EmptyState title="You have no orders yet" text="Your orders will appear here after you buy something." />
      ) : (
        data.map((order) => (
          <section key={order.orderId} className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-slate-950 via-slate-900 to-teal-950 px-5 py-4 text-white sm:px-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-300">Order</p>
                <p className="mt-1 text-base font-bold tracking-wide">{order.orderNumber}</p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-lg font-bold">{formatMoney(order.totalAmount)}</p>
                <p className="mt-0.5 text-xs text-slate-300">Ordered {formatDate(order.orderDate)} <span className="text-slate-500">&middot;</span> Delivered {formatDate(order.deliveredDate)}</p>
              </div>
            </div>
            <ul className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <li key={item.orderItemId} className="flex flex-col gap-4 px-4 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-slate-100 to-teal-50 text-teal-800 ring-1 ring-slate-200/70" aria-hidden="true">
                      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="m8 4 4 2 4-2 4 3-2 4-2-1v10H8V10l-2 1-2-4 4-3Z" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-900">{item.productName}</p>
                      <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-teal-700">{item.brand}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.category} <span className="px-1 text-slate-300">&middot;</span> Size {item.size} <span className="px-1 text-slate-300">&middot;</span> Qty {item.quantity} <span className="px-1 text-slate-300">&middot;</span> {formatMoney(item.unitPrice)}
                      </p>
                    </div>
                  </div>
                  {item.existingReturnId ? (
                    <Link to={`/returns/${item.existingReturnId}`} className="btn-secondary w-full shrink-0 sm:w-auto">
                      View return {item.existingReturnNumber}
                    </Link>
                  ) : !item.withinWindow ? (
                    <div className="flex w-full items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left sm:max-w-xs">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-800" aria-hidden="true">
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 8v4m0 4h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <div>
                        <p className="text-xs font-bold text-amber-950">Not eligible for return</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-amber-800">
                          {item.windowEndsOn
                            ? `The return window ended on ${formatDate(item.windowEndsOn)}.`
                            : 'This item has not been delivered yet, so it cannot be returned.'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <Link to={`/returns/new/${item.orderItemId}`} className="btn-primary w-full shrink-0 sm:w-auto">
                      Return item <span aria-hidden="true">&rarr;</span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
