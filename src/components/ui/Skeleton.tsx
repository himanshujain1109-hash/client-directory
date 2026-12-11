export function StatCardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="h-3.5 w-24 animate-pulse rounded bg-slate-200" />
        <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
      </div>
      <div className="mt-3 h-8 w-16 animate-pulse rounded bg-slate-200" />
      <div className="mt-2 h-3 w-32 animate-pulse rounded bg-slate-100" />
    </div>
  );
}

export function TableRowSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, index) => (
        <tr key={index} className="border-b border-slate-100">
          <td className="px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-slate-200" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-28 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-20 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          </td>
          <td className="px-4 py-3.5">
            <div className="h-3.5 w-32 animate-pulse rounded bg-slate-200" />
          </td>
          <td className="px-4 py-3.5">
            <div className="h-3.5 w-40 animate-pulse rounded bg-slate-100" />
          </td>
          <td className="px-4 py-3.5">
            <div className="h-3.5 w-28 animate-pulse rounded bg-slate-100" />
          </td>
          <td className="px-4 py-3.5">
            <div className="h-3.5 w-20 animate-pulse rounded bg-slate-100" />
          </td>
          <td className="px-4 py-3.5">
            <div className="h-3.5 w-14 animate-pulse rounded bg-slate-200" />
          </td>
          <td className="px-4 py-3.5">
            <div className="h-3.5 w-20 animate-pulse rounded bg-slate-100" />
          </td>
          <td className="px-4 py-3.5 text-right">
            <div className="ml-auto h-7 w-20 animate-pulse rounded bg-slate-100" />
          </td>
        </tr>
      ))}
    </>
  );
}

export function DetailPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="h-9 w-36 animate-pulse rounded-lg bg-slate-200" />
        <div className="flex gap-2">
          <div className="h-9 w-24 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-9 w-24 animate-pulse rounded-lg bg-slate-100" />
        </div>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 animate-pulse rounded-full bg-slate-200" />
          <div className="space-y-2">
            <div className="h-6 w-48 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-64 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white" />
        <div className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white" />
      </div>
    </div>
  );
}
