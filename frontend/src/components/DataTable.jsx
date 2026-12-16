import { useMemo, useState } from 'react';

export default function DataTable({ columns, rows, rowKey, emptyText = 'No rows to show.', highlightFirst = false }) {
  const [sort, setSort] = useState({ key: null, direction: 'asc' });

  const sorted = useMemo(() => {
    if (!sort.key) return rows;
    const column = columns.find((c) => c.key === sort.key);
    const getValue = column?.sortValue || ((row) => row[sort.key]);
    const copy = [...rows];
    copy.sort((a, b) => {
      const left = getValue(a);
      const right = getValue(b);
      if (left === right) return 0;
      if (left === null || left === undefined) return 1;
      if (right === null || right === undefined) return -1;
      const result = left > right ? 1 : -1;
      return sort.direction === 'asc' ? result : -result;
    });
    return copy;
  }, [rows, sort, columns]);

  const toggleSort = (key) => {
    setSort((current) =>
      current.key === key ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' } : { key, direction: 'asc' },
    );
  };
  const sortableColumns = columns.filter((column) => column.sortable);

  if (!rows || rows.length === 0) {
    return <div className="card px-6 py-10 text-center text-sm text-slate2">{emptyText}</div>;
  }

  return (
    <div className="card overflow-hidden">
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="whitespace-nowrap px-5 py-3.5 font-bold">
                  {column.sortable ? (
                    <button type="button" className="inline-flex items-center gap-1.5 transition hover:text-teal-700" onClick={() => toggleSort(column.key)}>
                      {column.header}
                      {sort.key === column.key && <span className="text-[9px] text-teal-600" aria-hidden="true">{sort.direction === 'asc' ? '\u25B2' : '\u25BC'}</span>}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, index) => (
              <tr
                key={rowKey(row)}
                className={`border-b border-slate-100 transition-colors last:border-0 hover:bg-teal-50/35 ${highlightFirst && index === 0 && !sort.key ? 'bg-teal-50/70' : ''}`}
              >
                {columns.map((column) => (
                  <td key={column.key} className="px-5 py-4 align-middle">
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sortableColumns.length > 0 && (
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-3 md:hidden">
          <label htmlFor="mobile-table-sort" className="text-xs font-semibold text-slate-500">Sort list</label>
          <div className="flex items-center gap-2">
            <select
              id="mobile-table-sort"
              className="input w-auto py-2 text-xs"
              value={sort.key || ''}
              onChange={(event) => {
                const key = event.target.value;
                setSort(key ? { key, direction: 'asc' } : { key: null, direction: 'asc' });
              }}
            >
              <option value="">Default order</option>
              {sortableColumns.map((column) => <option key={column.key} value={column.key}>{column.header}</option>)}
            </select>
            {sort.key && (
              <button type="button" className="btn-secondary px-3 py-2 text-xs" onClick={() => toggleSort(sort.key)}>
                {sort.direction === 'asc' ? 'Ascending' : 'Descending'}
              </button>
            )}
          </div>
        </div>
      )}
      <div className="divide-y divide-slate-100 md:hidden">
        {sorted.map((row, index) => (
          <article key={rowKey(row)} className={`space-y-3 p-4 ${highlightFirst && index === 0 && !sort.key ? 'bg-teal-50/70' : ''}`}>
            {columns.map((column) => (
              <div key={column.key} className="flex items-start justify-between gap-4">
                <span className="shrink-0 pt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {column.header || 'Action'}
                </span>
                <span className="text-right text-sm font-medium text-slate-800">
                  {column.render ? column.render(row) : row[column.key]}
                </span>
              </div>
            ))}
          </article>
        ))}
      </div>
    </div>
  );
}
