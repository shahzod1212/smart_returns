import { formatDateTime } from '../utils/format.js';

export default function LabelCard({ returnNumber, labelCode, trackingNumber, issuedAt }) {
  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-slate-950 via-slate-900 to-teal-950 px-5 py-4 text-white sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/10 text-teal-200" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9ZM4.5 7.8 12 12l7.5-4.2M12 12v8.5" strokeLinejoin="round" />
            </svg>
          </span>
          <div>
            <p className="text-base font-bold">Your return label is ready</p>
            <p className="mt-0.5 text-xs text-slate-300">Issued {formatDateTime(issuedAt)}</p>
          </div>
        </div>
        <span className="rounded-full border border-teal-300/20 bg-teal-300/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-teal-200">
          Keep this label handy
        </span>
      </div>
      <div className="grid gap-3 bg-[#fbfaf6] p-4 sm:grid-cols-3 sm:p-5">
        <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Return number</p>
          <p className="mt-1.5 break-all font-bold text-slate-900">{returnNumber}</p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Label code</p>
          <p className="mt-1.5 break-all font-bold tracking-wide text-slate-900">{labelCode}</p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Tracking number</p>
          <p className="mt-1.5 break-all font-bold tracking-wide text-slate-900">{trackingNumber}</p>
        </div>
      </div>
      <div className="mx-4 rounded-xl border border-dashed border-slate-300 bg-white p-3 sm:mx-5">
        <div className="label-tag h-12 opacity-80" aria-hidden="true" />
        <p className="mt-2 text-center font-mono text-[10px] tracking-[0.32em] text-slate-500">{trackingNumber}</p>
      </div>
      <ol className="grid gap-3 p-4 sm:grid-cols-3 sm:p-5">
        <li className="flex items-start gap-3 rounded-xl bg-teal-50/70 p-3 text-xs leading-relaxed text-slate-600">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-teal-800 text-[10px] font-bold text-white">1</span>
          Pack the item in its original packaging with the tags attached.
        </li>
        <li className="flex items-start gap-3 rounded-xl bg-teal-50/70 p-3 text-xs leading-relaxed text-slate-600">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-teal-800 text-[10px] font-bold text-white">2</span>
          Attach or show this label at any carrier point.
        </li>
        <li className="flex items-start gap-3 rounded-xl bg-teal-50/70 p-3 text-xs leading-relaxed text-slate-600">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-teal-800 text-[10px] font-bold text-white">3</span>
          Drop off the parcel. Your status updates automatically after the carrier scan.
        </li>
      </ol>
    </section>
  );
}
