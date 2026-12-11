import {
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  Copy,
  Globe,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import {
  cn,
  formatDateTime,
  getAvatarTone,
  getInitials,
  getStatusTextClass,
} from '../../lib/utils.ts';
import { normalizeWebsiteUrl } from '../../lib/validations.ts';
import type { Client } from '../../types/client.ts';
import { DetailPageSkeleton } from '../ui/Skeleton.tsx';

interface ClientDetailViewProps {
  client: Client | null;
  loading: boolean;
  error: string | null;
  onBack: () => void;
  onEdit: (id: string) => void;
  onDelete: (client: Client) => void;
}

export function ClientDetailView({
  client,
  loading,
  error,
  onBack,
  onEdit,
  onDelete,
}: ClientDetailViewProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  if (loading) {
    return <DetailPageSkeleton />;
  }

  if (error || !client) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <h2 className="text-lg font-semibold text-slate-900">
          {error || 'Client record not found'}
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          The requested client record could not be loaded or may have been removed.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Directory</span>
        </button>
      </div>
    );
  }

  const fullName = `${client.first_name} ${client.last_name}`;
  const initials = getInitials(client.first_name, client.last_name);
  const avatarTone = getAvatarTone(client.email);
  const safeWebsite = normalizeWebsiteUrl(client.website);

  const locationParts = [
    client.address,
    [client.city, client.state].filter(Boolean).join(', '),
    [client.postal_code, client.country].filter(Boolean).join(' '),
  ].filter((part) => Boolean(part && part.trim().length > 0));

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(client.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Clipboard API unavailable in non-HTTPS iframe contexts; ignore silently
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Directory</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onEdit(client.id)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Pencil className="h-4 w-4" />
            <span>Edit Client</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(client)}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Primary Profile Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span
              className={cn(
                'flex h-14 w-14 shrink-0 items-center justify-center rounded-full border text-base font-bold',
                avatarTone,
              )}
            >
              {initials}
            </span>
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                {fullName}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                {client.job_title && (
                  <>
                    <span>{client.job_title}</span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                  </>
                )}
                <span className="font-medium text-slate-800">
                  {client.company_name}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>{client.category}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className={cn('font-semibold', getStatusTextClass(client.status))}>
                  {client.status}
                </span>
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-500 font-mono tabular-nums">
            ID: {client.id.slice(0, 8)}
          </div>
        </div>
      </section>

      {/* Contact & Company Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Contact Details */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-sm font-semibold text-slate-900">
            Contact Information
          </h3>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <dt className="flex items-center gap-2 text-slate-500">
                <Mail className="h-4 w-4 text-slate-400" />
                <span>Email</span>
              </dt>
              <dd className="flex items-center gap-2 text-right font-medium text-slate-900">
                <a
                  href={`mailto:${client.email}`}
                  className="break-all hover:text-indigo-700 hover:underline"
                >
                  {client.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  {copiedEmail ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <dt className="flex items-center gap-2 text-slate-500">
                <Phone className="h-4 w-4 text-slate-400" />
                <span>Phone</span>
              </dt>
              <dd className="font-mono text-sm font-medium text-slate-900 tabular-nums">
                {client.phone}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4">
              <dt className="text-slate-500">Job Title</dt>
              <dd className="font-medium text-slate-900">
                {client.job_title || 'Not specified'}
              </dd>
            </div>
          </dl>
        </section>

        {/* Company & Location Details */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-sm font-semibold text-slate-900">
            Company & Location
          </h3>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <dt className="flex items-center gap-2 text-slate-500">
                <Building2 className="h-4 w-4 text-slate-400" />
                <span>Company</span>
              </dt>
              <dd className="text-right font-medium text-slate-900">
                {client.company_name}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <dt className="text-slate-500">Industry</dt>
              <dd className="text-right font-medium text-slate-900">
                {client.industry || 'Not specified'}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <dt className="flex items-center gap-2 text-slate-500">
                <Globe className="h-4 w-4 text-slate-400" />
                <span>Website</span>
              </dt>
              <dd className="text-right font-medium">
                {safeWebsite ? (
                  <a
                    href={safeWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-700 hover:underline break-all"
                  >
                    {safeWebsite}
                  </a>
                ) : (
                  <span className="text-slate-500 font-normal">Not specified</span>
                )}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4">
              <dt className="flex items-center gap-2 text-slate-500 shrink-0">
                <MapPin className="h-4 w-4 text-slate-400" />
                <span>Address</span>
              </dt>
              <dd className="text-right text-slate-800">
                {locationParts.length > 0 ? (
                  <div className="space-y-0.5">
                    {locationParts.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                ) : (
                  <span className="text-slate-500">Not specified</span>
                )}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Notes & Audit Timestamps */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-slate-900">Account Notes</h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {client.notes || 'No internal notes recorded for this client yet.'}
            </p>
          </div>

          <div className="border-t border-slate-100 pt-4 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
            <h3 className="text-sm font-semibold text-slate-900">Record Timeline</h3>
            <dl className="mt-3 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-1.5 text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>Date Created</span>
                </dt>
                <dd className="font-medium text-slate-800 tabular-nums">
                  {formatDateTime(client.created_at)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-1.5 text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>Last Updated</span>
                </dt>
                <dd className="font-medium text-slate-800 tabular-nums">
                  {formatDateTime(client.updated_at)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
