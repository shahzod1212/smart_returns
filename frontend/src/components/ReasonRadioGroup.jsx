import { REASONS } from '../utils/constants.js';

export default function ReasonRadioGroup({ value, onChange, disabled }) {
  return (
    <fieldset disabled={disabled}>
      <legend className="mb-4 text-base font-bold tracking-tight text-slate-900">What is the reason for your return?</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {REASONS.map((reason) => {
          const selected = value === reason.value;
          return (
            <label
              key={reason.value}
              className={`flex min-h-24 cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm transition-all ${
                selected
                  ? 'border-teal-700 bg-teal-50/80 shadow-md shadow-teal-900/5 ring-2 ring-teal-700/10'
                  : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md'
              }`}
            >
              <input
                type="radio"
                name="reason"
                value={reason.value}
                checked={selected}
                onChange={() => onChange(reason.value)}
                className="mt-1 h-4 w-4 shrink-0 accent-teal-700"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-slate-900">{reason.label}</span>
                <span className="mt-1 block text-xs leading-relaxed text-slate-500">{reason.hint}</span>
              </span>
              {selected && (
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-teal-700 text-white" aria-hidden="true">
                  <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="m4 10 4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
