import { STATUS_LABEL, STATUS_STYLE } from '../utils/constants.js';

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        STATUS_STYLE[status] || 'border-line bg-white text-ink'
      }`}
    >
      {STATUS_LABEL[status] || status}
    </span>
  );
}
