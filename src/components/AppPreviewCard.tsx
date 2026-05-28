import type { ListingPreview } from '../types/audit'

type Props = {
  preview: ListingPreview
  onConfirm: () => void
  onReject: () => void
  disabled?: boolean
}

export function AppPreviewCard({ preview, onConfirm, onReject, disabled }: Props) {
  return (
    <div className="my-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Confirm this app
        </p>
      </div>
      <div className="flex gap-4 p-4">
        {preview.iconUrl ? (
          <img
            src={preview.iconUrl}
            alt=""
            className="h-16 w-16 shrink-0 rounded-2xl shadow-md"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-200 text-2xl">
            📱
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-semibold text-slate-900">{preview.name}</h3>
          <p className="text-sm text-slate-600">{preview.developer}</p>
          <div className="mt-2 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
              {preview.category}
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
              {preview.country.toUpperCase()} storefront
            </span>
            {preview.averageRating != null && (
              <span className="rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-800">
                {preview.averageRating.toFixed(1)}★
                {preview.ratingCount != null && ` (${preview.ratingCount.toLocaleString()})`}
              </span>
            )}
          </div>
          {preview.subtitle && (
            <p className="mt-2 text-sm italic text-slate-500">{preview.subtitle}</p>
          )}
        </div>
      </div>
      <div className="flex gap-2 border-t border-slate-100 bg-slate-50/80 px-4 py-3">
        <button
          type="button"
          disabled={disabled}
          onClick={onConfirm}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          Yes, audit this app
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={onReject}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          Wrong app
        </button>
      </div>
    </div>
  )
}
