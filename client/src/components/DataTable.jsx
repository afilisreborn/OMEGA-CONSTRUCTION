import { LoadingSpinner, EmptyState } from './StateFeedback';

export default function DataTable({ columns, data, loading, emptyTitle, emptyDescription, keyField = '_id' }) {
  if (loading) return <LoadingSpinner />;
  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="w-full overflow-x-auto border border-neutral-200 bg-white">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-neutral-100 border-b border-neutral-200">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-neutral-600 whitespace-nowrap ${
                  col.align === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200">
          {data.map((row) => (
            <tr key={row[keyField]} className="hover:bg-neutral-50 transition-colors">
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3.5 text-sm text-neutral-900 ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
