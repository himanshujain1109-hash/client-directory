import { AlertTriangle, Loader2, X } from 'lucide-react';
import type { Client } from '../../types/client.ts';

interface DeleteClientModalProps {
  client: Client | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteClientModal({
  client,
  deleting,
  onCancel,
  onConfirm,
}: DeleteClientModalProps) {
  if (!client) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2
          id="delete-modal-title"
          className="mt-4 text-lg font-semibold text-slate-900"
        >
          Delete client record?
        </h2>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          This will permanently remove{' '}
          <span className="font-semibold text-slate-900">
            {client.first_name} {client.last_name}
          </span>{' '}
          ({client.company_name}) from the client directory. This action cannot be
          undone.
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{deleting ? 'Deleting...' : 'Delete Client'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
