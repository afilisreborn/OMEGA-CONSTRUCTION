export default function StatCard({ label, value, subtext, icon: Icon }) {
  return (
    <div className="bg-white border border-neutral-200 p-5 flex flex-col justify-between transition-colors hover:border-black">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
          {label}
        </span>
        {Icon && (
          <div className="p-2 bg-neutral-100 border border-neutral-200 text-black">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>
      <div className="mt-4 min-w-0">
        <div className="text-lg sm:text-xl font-bold tracking-tight text-black tabular-nums break-words">
          {value}
        </div>
        {subtext && <p className="mt-1 text-xs text-neutral-500">{subtext}</p>}
      </div>
    </div>
  );
}
