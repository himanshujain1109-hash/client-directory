import { ArrowLeft, Loader2, RotateCcw, Save } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { cn } from '../../lib/utils.ts';
import { clientPayloadSchema, extractFieldErrors } from '../../lib/validations.ts';
import {
  CLIENT_CATEGORIES,
  CLIENT_STATUSES,
  type Client,
  type ClientCategory,
  type ClientFormInput,
  type ClientStatus,
} from '../../types/client.ts';

interface ClientFormProps {
  mode: 'create' | 'edit';
  initialClient?: Client | null;
  submitting: boolean;
  serverFieldErrors?: Record<string, string>;
  onSubmit: (payload: ClientFormInput) => Promise<void>;
  onCancel: () => void;
}

interface FormState {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company_name: string;
  job_title: string;
  industry: string;
  website: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  category: ClientCategory;
  status: ClientStatus;
  notes: string;
}

function buildInitialState(client?: Client | null): FormState {
  return {
    first_name: client?.first_name ?? '',
    last_name: client?.last_name ?? '',
    email: client?.email ?? '',
    phone: client?.phone ?? '',
    company_name: client?.company_name ?? '',
    job_title: client?.job_title ?? '',
    industry: client?.industry ?? '',
    website: client?.website ?? '',
    address: client?.address ?? '',
    city: client?.city ?? '',
    state: client?.state ?? '',
    country: client?.country ?? '',
    postal_code: client?.postal_code ?? '',
    category: client?.category ?? 'Small Business',
    status: client?.status ?? 'Active',
    notes: client?.notes ?? '',
  };
}

export function ClientForm({
  mode,
  initialClient,
  submitting,
  serverFieldErrors,
  onSubmit,
  onCancel,
}: ClientFormProps) {
  const [values, setValues] = useState<FormState>(() => buildInitialState(initialClient));
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setValues(buildInitialState(initialClient));
    setErrors({});
  }, [initialClient]);

  useEffect(() => {
    if (serverFieldErrors && Object.keys(serverFieldErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverFieldErrors }));
    }
  }, [serverFieldErrors]);

  const handleChange = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleReset = () => {
    setValues(buildInitialState(initialClient));
    setErrors({});
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = clientPayloadSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(extractFieldErrors(parsed.error.issues));
      return;
    }
    setErrors({});
    await onSubmit(parsed.data);
  };

  const inputClass = (field: keyof FormState) =>
    cn(
      'mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2',
      errors[field]
        ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20',
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Directory</span>
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white"
      >
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-900">
            {mode === 'create' ? 'Add New Client' : 'Edit Client Details'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Fields marked with <span className="text-red-600">*</span> are required.
            Email addresses must be unique across the directory.
          </p>
        </div>

        <div className="space-y-8 p-6">
          {/* Section 1: Primary Contact */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Primary Contact
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="first_name"
                  className="block text-xs font-medium text-slate-700"
                >
                  First Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="first_name"
                  type="text"
                  value={values.first_name}
                  onChange={(e) => handleChange('first_name', e.target.value)}
                  placeholder="Claire"
                  className={inputClass('first_name')}
                />
                {errors.first_name && (
                  <p className="mt-1 text-xs text-red-600">{errors.first_name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="last_name"
                  className="block text-xs font-medium text-slate-700"
                >
                  Last Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="last_name"
                  type="text"
                  value={values.last_name}
                  onChange={(e) => handleChange('last_name', e.target.value)}
                  placeholder="Vance"
                  className={inputClass('last_name')}
                />
                {errors.last_name && (
                  <p className="mt-1 text-xs text-red-600">{errors.last_name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-medium text-slate-700"
                >
                  Email Address <span className="text-red-600">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  value={values.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="claire.vance@company.example"
                  className={inputClass('email')}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs font-medium text-slate-700"
                >
                  Phone Number <span className="text-red-600">*</span>
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={values.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+1 (415) 890-2314"
                  className={cn(inputClass('phone'), 'font-mono tabular-nums')}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="job_title"
                  className="block text-xs font-medium text-slate-700"
                >
                  Job Title
                </label>
                <input
                  id="job_title"
                  type="text"
                  value={values.job_title}
                  onChange={(e) => handleChange('job_title', e.target.value)}
                  placeholder="VP of Operations"
                  className={inputClass('job_title')}
                />
                {errors.job_title && (
                  <p className="mt-1 text-xs text-red-600">{errors.job_title}</p>
                )}
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 2: Company & Classification */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Company & Classification
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="company_name"
                  className="block text-xs font-medium text-slate-700"
                >
                  Company Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="company_name"
                  type="text"
                  value={values.company_name}
                  onChange={(e) => handleChange('company_name', e.target.value)}
                  placeholder="Northstar Cloud Systems"
                  className={inputClass('company_name')}
                />
                {errors.company_name && (
                  <p className="mt-1 text-xs text-red-600">{errors.company_name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="industry"
                  className="block text-xs font-medium text-slate-700"
                >
                  Industry
                </label>
                <input
                  id="industry"
                  type="text"
                  value={values.industry}
                  onChange={(e) => handleChange('industry', e.target.value)}
                  placeholder="Cloud Computing"
                  className={inputClass('industry')}
                />
                {errors.industry && (
                  <p className="mt-1 text-xs text-red-600">{errors.industry}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="category"
                  className="block text-xs font-medium text-slate-700"
                >
                  Client Category <span className="text-red-600">*</span>
                </label>
                <select
                  id="category"
                  value={values.category}
                  onChange={(e) =>
                    handleChange('category', e.target.value as ClientCategory)
                  }
                  className={inputClass('category')}
                >
                  {CLIENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-xs text-red-600">{errors.category}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="status"
                  className="block text-xs font-medium text-slate-700"
                >
                  Client Status <span className="text-red-600">*</span>
                </label>
                <select
                  id="status"
                  value={values.status}
                  onChange={(e) =>
                    handleChange('status', e.target.value as ClientStatus)
                  }
                  className={inputClass('status')}
                >
                  {CLIENT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {errors.status && (
                  <p className="mt-1 text-xs text-red-600">{errors.status}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="website"
                  className="block text-xs font-medium text-slate-700"
                >
                  Website
                </label>
                <input
                  id="website"
                  type="url"
                  value={values.website}
                  onChange={(e) => handleChange('website', e.target.value)}
                  placeholder="https://company.example"
                  className={inputClass('website')}
                />
                {errors.website && (
                  <p className="mt-1 text-xs text-red-600">{errors.website}</p>
                )}
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 3: Location & Notes */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Location & Account Notes
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="address"
                  className="block text-xs font-medium text-slate-700"
                >
                  Street Address
                </label>
                <input
                  id="address"
                  type="text"
                  value={values.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="540 Howard St, Suite 400"
                  className={inputClass('address')}
                />
              </div>

              <div>
                <label
                  htmlFor="city"
                  className="block text-xs font-medium text-slate-700"
                >
                  City
                </label>
                <input
                  id="city"
                  type="text"
                  value={values.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  placeholder="San Francisco"
                  className={inputClass('city')}
                />
              </div>

              <div>
                <label
                  htmlFor="state"
                  className="block text-xs font-medium text-slate-700"
                >
                  State / Province
                </label>
                <input
                  id="state"
                  type="text"
                  value={values.state}
                  onChange={(e) => handleChange('state', e.target.value)}
                  placeholder="CA"
                  className={inputClass('state')}
                />
              </div>

              <div>
                <label
                  htmlFor="country"
                  className="block text-xs font-medium text-slate-700"
                >
                  Country
                </label>
                <input
                  id="country"
                  type="text"
                  value={values.country}
                  onChange={(e) => handleChange('country', e.target.value)}
                  placeholder="United States"
                  className={inputClass('country')}
                />
              </div>

              <div>
                <label
                  htmlFor="postal_code"
                  className="block text-xs font-medium text-slate-700"
                >
                  Postal Code
                </label>
                <input
                  id="postal_code"
                  type="text"
                  value={values.postal_code}
                  onChange={(e) => handleChange('postal_code', e.target.value)}
                  placeholder="94105"
                  className={cn(inputClass('postal_code'), 'font-mono tabular-nums')}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="notes"
                  className="block text-xs font-medium text-slate-700"
                >
                  Notes
                </label>
                <textarea
                  id="notes"
                  rows={4}
                  value={values.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  placeholder="Account preferences, renewal dates, or relationship context..."
                  className={cn(inputClass('notes'), 'h-auto py-2.5 resize-y')}
                />
                {errors.notes && (
                  <p className="mt-1 text-xs text-red-600">{errors.notes}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Form Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-4 rounded-b-xl">
          <button
            type="button"
            onClick={handleReset}
            disabled={submitting}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4 text-slate-500" />
            <span>Reset Form</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>
                {submitting
                  ? 'Saving...'
                  : mode === 'create'
                    ? 'Save Client'
                    : 'Save Changes'}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
