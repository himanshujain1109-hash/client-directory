import { Database, FileDown, Loader2, RotateCcw, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { resetDemoClients } from '../../lib/api.ts';
import type { DashboardStats } from '../../types/client.ts';
import { useToast } from '../ui/Toast.tsx';

interface SettingsViewProps {
  stats: DashboardStats | null;
  onDataReset: () => Promise<void>;
}

export function SettingsView({ stats, onDataReset }: SettingsViewProps) {
  const { showToast } = useToast();
  const [resetting, setResetting] = useState(false);
  const storageMode = stats?.storageMode ?? 'demo-local';

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      const res = await resetDemoClients();
      await onDataReset();
      showToast({
        variant: 'success',
        title: 'Demo directory restored',
        description: res.message,
      });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Unable to reset demo data',
        description: err instanceof Error ? err.message : 'Unexpected error',
      });
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Database & Storage Mode
              </h2>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                {storageMode === 'supabase'
                  ? 'Connected to Supabase PostgreSQL using server-side service credentials.'
                  : stats?.isVercelEphemeral
                    ? 'Running in temporary serverless demo storage because Supabase environment variables are not configured in Vercel yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Project Settings for permanent persistence.'
                    : 'Running in persistent local demo storage mode because Supabase environment variables are not configured yet. Records persist across browser refreshes on this server.'}
              </p>
            </div>
          </div>

          <span
            className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
              storageMode === 'supabase'
                ? 'text-emerald-700'
                : stats?.isVercelEphemeral
                  ? 'text-amber-700'
                  : 'text-indigo-700'
            }`}
          >
            {storageMode === 'supabase'
              ? 'Supabase Connected'
              : stats?.isVercelEphemeral
                ? 'Temporary Serverless Demo'
                : 'Local Demo Persistence'}
          </span>
        </div>

        {storageMode === 'demo-local' && (
          <div className="mt-6 border-t border-slate-100 pt-5">
            <h3 className="text-sm font-semibold text-slate-900">
              Connect Your Own Supabase PostgreSQL Instance
            </h3>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-600">
              <li>
                Open your Supabase project SQL Editor and run{' '}
                <code className="font-mono text-xs text-slate-800">
                  supabase/schema.sql
                </code>{' '}
                followed by{' '}
                <code className="font-mono text-xs text-slate-800">
                  supabase/seed.sql
                </code>
                .
              </li>
              <li>
                Configure{' '}
                <code className="font-mono text-xs text-slate-800">SUPABASE_URL</code>{' '}
                and{' '}
                <code className="font-mono text-xs text-slate-800">
                  SUPABASE_SERVICE_ROLE_KEY
                </code>{' '}
                in your environment variables (keep the service-role key strictly server-side).
              </li>
              <li>
                Restart the server—all REST endpoints automatically route reads and
                writes to PostgreSQL.
              </li>
            </ol>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Restore Sample Dataset
                </p>
                <p className="text-xs text-slate-500">
                  Reset the local directory back to the original 18 synthetic client records.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetDemo}
                disabled={resetting}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {resetting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RotateCcw className="h-3.5 w-3.5" />
                )}
                <span>{resetting ? 'Restoring...' : 'Reset Demo Data'}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
              <FileDown className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Project Presentation Deck
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Download the 14-slide PowerPoint presentation with embedded live website screenshots.
              </p>
            </div>
          </div>
          <a
            href="/ClientHub_Presentation.pptx"
            download="ClientHub_Presentation.pptx"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
          >
            <FileDown className="h-4 w-4" />
            <span>Download PPTX</span>
          </a>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Validation & Security Safeguards
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                All create and update requests are validated on both client and server
                with Zod schemas.
              </li>
              <li>
                Case-insensitive duplicate email checks return HTTP 409 Conflict with
                field-level guidance.
              </li>
              <li>
                External website URLs are validated to permit only{' '}
                <code className="font-mono text-xs text-slate-800">http:</code> and{' '}
                <code className="font-mono text-xs text-slate-800">https:</code>{' '}
                protocols.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
