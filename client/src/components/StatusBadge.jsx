const STYLE_MAP = {
  // Order statuses
  Pending: 'bg-white text-black border border-black',
  Confirmed: 'bg-neutral-200 text-black border border-neutral-400',
  Processing: 'bg-neutral-800 text-white border border-neutral-800',
  Dispatched: 'bg-neutral-700 text-white border border-neutral-700',
  Delivered: 'bg-black text-white border border-black',
  Cancelled: 'bg-neutral-100 text-neutral-500 border border-neutral-300 line-through',
  // Stock & general
  'In Stock': 'bg-black text-white border border-black',
  'Low Stock': 'bg-neutral-200 text-black border border-black font-semibold',
  'Out of Stock': 'bg-white text-neutral-500 border border-neutral-400',
  Active: 'bg-black text-white border border-black',
  Inactive: 'bg-neutral-100 text-neutral-600 border border-neutral-300',
  // Project statuses
  Planned: 'bg-white text-black border border-neutral-400',
  Ongoing: 'bg-neutral-900 text-white border border-neutral-900',
  'On Hold': 'bg-neutral-200 text-neutral-800 border border-neutral-400',
  Completed: 'bg-black text-white border border-black',
  // Contact messages
  New: 'bg-black text-white border border-black',
  Read: 'bg-neutral-200 text-black border border-neutral-400',
  Replied: 'bg-white text-black border border-black',
};

export default function StatusBadge({ status }) {
  const classes = STYLE_MAP[status] || 'bg-neutral-100 text-black border border-neutral-300';
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap px-2.5 py-0.5 text-xs font-medium tracking-wide uppercase ${classes}`}
    >
      {status}
    </span>
  );
}
