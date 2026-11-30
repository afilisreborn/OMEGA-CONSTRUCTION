import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner, EmptyState } from '../../components/StateFeedback';

export default function MessagesPage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: messages, isLoading } = useQuery({
    queryKey: ['contact-messages'],
    queryFn: async () => (await api.get('/contact')).data.data,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/contact/${id}/status`, { status }),
    onSuccess: () => {
      addToast('Inquiry status updated.', 'success');
      queryClient.invalidateQueries({ queryKey: ['contact-messages'] });
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Customer Inquiries</h1>
        <p className="text-sm text-neutral-500">Messages submitted through the public Contact Us form</p>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : !messages || messages.length === 0 ? (
        <EmptyState title="No inquiries yet" />
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg._id} className="bg-white border border-neutral-200 p-6 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold">{msg.subject}</h2>
                  <p className="text-xs text-neutral-500 font-mono">
                    {msg.name} ({msg.email}) {msg.phone ? `• ${msg.phone}` : ''} •{' '}
                    {formatDateTime(msg.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={msg.status} />
                  <select
                    value={msg.status}
                    onChange={(e) => statusMutation.mutate({ id: msg._id, status: e.target.value })}
                    className="px-2 py-1 border border-neutral-300 text-xs"
                  >
                    <option value="New">New</option>
                    <option value="Read">Read</option>
                    <option value="Replied">Replied</option>
                  </select>
                </div>
              </div>
              <p className="text-sm text-neutral-700 leading-relaxed border-t border-neutral-100 pt-3">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
