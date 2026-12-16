import { STATUS_LABEL } from '../utils/constants.js';
import { formatDateTime } from '../utils/format.js';

export default function StatusTimeline({ history }) {
  if (!history || history.length === 0) {
    return <p className="text-sm text-slate2">No status changes recorded yet.</p>;
  }
  return (
    <ol className="relative ml-2 border-l border-line">
      {history.map((entry, index) => {
        const last = index === history.length - 1;
        return (
          <li key={`${entry.toStatus}-${index}`} className="relative pb-5 pl-6 last:pb-0">
            <span
              className={`absolute -left-[7px] top-1 h-3.5 w-3.5 rounded-full border-2 ${
                last ? 'border-brand-600 bg-brand-600' : 'border-line bg-white'
              }`}
            />
            <p className={`text-sm ${last ? 'font-semibold' : 'font-medium'}`}>{STATUS_LABEL[entry.toStatus] || entry.toStatus}</p>
            <p className="text-xs text-slate2">{formatDateTime(entry.changedAt)}</p>
          </li>
        );
      })}
    </ol>
  );
}
