import type { AsoAuditReport, Recommendation } from '../types/audit'

function ScoreBar({ score, weight }: { score: number; weight: number }) {
  const pct = (score / 10) * 100
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-10 text-right text-sm font-semibold tabular-nums text-slate-800">
        {score}/10
      </span>
      <span className="w-10 text-right text-xs text-slate-400">{Math.round(weight * 100)}%</span>
    </div>
  )
}

function RecommendationList({
  title,
  items,
  accent,
}: {
  title: string
  items: Recommendation[]
  accent: string
}) {
  if (!items.length) return null
  return (
    <section className="mt-6">
      <h3 className={`mb-3 text-sm font-bold uppercase tracking-wide ${accent}`}>{title}</h3>
      <ul className="space-y-4">
        {items.map((item, i) => (
          <li
            key={i}
            className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm"
          >
            <p className="font-medium text-slate-900">{item.title}</p>
            <p className="mt-1 text-sm text-slate-600">{item.evidence}</p>
            {(item.before || item.after) && (
              <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                {item.before && (
                  <div className="rounded-lg bg-red-50 p-2 text-red-900">
                    <span className="font-semibold">Before: </span>
                    {item.before}
                  </div>
                )}
                {item.after && (
                  <div className="rounded-lg bg-emerald-50 p-2 text-emerald-900">
                    <span className="font-semibold">After: </span>
                    {item.after}
                  </div>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

type Props = { report: AsoAuditReport }

export function AuditReportView({ report }: Props) {
  const scoreColor =
    report.overallScore >= 75
      ? 'text-emerald-600'
      : report.overallScore >= 50
        ? 'text-amber-600'
        : 'text-rose-600'

  return (
    <div className="my-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950 px-6 py-8 text-white">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
          ASO Score Card
        </p>
        <h2 className="mt-1 text-2xl font-bold">{report.appName}</h2>
        <p className="mt-2 max-w-xl text-sm text-slate-300">{report.summary}</p>
        <div className="mt-6 flex items-end gap-2">
          <span className={`text-5xl font-bold tabular-nums ${scoreColor}`}>
            {report.overallScore}
          </span>
          <span className="mb-2 text-lg text-slate-400">/ 100</span>
        </div>
      </div>

      <div className="p-6">
        <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-500">
          Dimension scores
        </h3>
        <ul className="space-y-4">
          {report.dimensions.map(dim => (
            <li key={dim.id}>
              <div className="mb-1 flex justify-between gap-2">
                <span className="text-sm font-medium text-slate-800">{dim.label}</span>
              </div>
              <ScoreBar score={dim.score} weight={dim.weight} />
              <p className="mt-1 text-xs text-slate-500">{dim.rationale}</p>
              {dim.evidence.length > 0 && (
                <ul className="mt-1 list-inside list-disc text-xs text-slate-400">
                  {dim.evidence.slice(0, 2).map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>

        {report.competitors.length > 0 && (
          <section className="mt-8">
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
              Competitor comparison
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-100">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2">App</th>
                    <th className="px-3 py-2">Rating</th>
                    <th className="px-3 py-2">Reviews</th>
                    <th className="px-3 py-2">Screenshots</th>
                    <th className="px-3 py-2">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {report.competitors.map((row, i) => (
                    <tr key={i} className="border-t border-slate-100">
                      <td className="px-3 py-2 font-medium text-slate-900">
                        {row.name}
                        <span className="block text-xs font-normal text-slate-500">
                          {row.developer}
                        </span>
                      </td>
                      <td className="px-3 py-2 tabular-nums">
                        {row.rating != null ? `${row.rating.toFixed(1)}★` : '—'}
                      </td>
                      <td className="px-3 py-2 tabular-nums">
                        {row.ratingCount?.toLocaleString() ?? '—'}
                      </td>
                      <td className="px-3 py-2 tabular-nums">{row.screenshotCount}</td>
                      <td className="px-3 py-2 text-xs text-slate-600">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <RecommendationList
          title="Quick wins"
          items={report.quickWins}
          accent="text-emerald-700"
        />
        <RecommendationList
          title="High-impact changes"
          items={report.highImpact}
          accent="text-amber-700"
        />
        <RecommendationList
          title="Strategic recommendations"
          items={report.strategic}
          accent="text-violet-700"
        />
      </div>
    </div>
  )
}
