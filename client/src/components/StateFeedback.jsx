import { Loader2, Inbox, AlertTriangle } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading data...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-neutral-500">
      <Loader2 className="w-7 h-7 animate-spin text-black mb-3" />
      <span className="text-xs uppercase tracking-widest">{label}</span>
    </div>
  );
}

export function EmptyState({ title = 'No records found', description = 'Try adjusting your search or filters.', action = null }) {
  return (
    <div className="border border-dashed border-neutral-300 bg-neutral-50 py-14 px-6 text-center">
      <Inbox className="w-8 h-8 mx-auto text-neutral-400 mb-3" />
      <h3 className="text-sm font-semibold uppercase tracking-wider text-black">{title}</h3>
      <p className="mt-1 text-sm text-neutral-500 max-w-md mx-auto">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message = 'Failed to load data.', onRetry }) {
  return (
    <div className="border border-black bg-neutral-50 py-12 px-6 text-center">
      <AlertTriangle className="w-8 h-8 mx-auto text-black mb-3" />
      <h3 className="text-sm font-semibold uppercase tracking-wider text-black">Error</h3>
      <p className="mt-1 text-sm text-neutral-600 max-w-md mx-auto">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 px-4 py-2 bg-black text-white text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800"
        >
          Retry
        </button>
      )}
    </div>
  );
}
