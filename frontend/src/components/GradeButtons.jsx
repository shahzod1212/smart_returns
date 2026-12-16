import { GRADES } from '../utils/constants.js';

export default function GradeButtons({ onSelect, disabled }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {GRADES.map((grade) => (
        <button
          key={grade.value}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(grade.value)}
          className={`rounded-lg border-2 bg-white px-4 py-5 text-left transition-colors disabled:opacity-50 ${grade.style}`}
        >
          <span className="block text-base font-semibold">{grade.label}</span>
          <span className="mt-1 block text-xs">{grade.hint}</span>
        </button>
      ))}
    </div>
  );
}
