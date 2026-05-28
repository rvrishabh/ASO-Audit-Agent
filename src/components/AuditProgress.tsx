import type { AuditProgress as ProgressItem } from "../types/audit";

const STEPS = [
  { id: "collect-data", label: "Gathering data" },
  { id: "run-audit", label: "Running analysis" },
  { id: "start", label: "Starting" },
];

type Props = {
  items: ProgressItem[];
};

export function AuditProgress({ items }: Props) {
  if (!items.length) return null;

  const latest = items[items.length - 1];

  console.log(items);

  return (
    <div className="my-3 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-indigo-600" />
        </span>
        <p className="text-sm font-semibold text-indigo-900">
          Audit in progress
        </p>
      </div>
      <ul className="mb-3 space-y-1">
        {STEPS.map((step) => {
          const done = items.some((i) => i.step === step.id);
          const active = latest.step === step.id;
          return (
            <li key={step.id} className="flex items-center gap-2 text-xs">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  done
                    ? "bg-indigo-600"
                    : active
                      ? "bg-indigo-400 animate-pulse"
                      : "bg-slate-300"
                }`}
              />
              <span
                className={
                  done || active ? "text-indigo-900" : "text-slate-400"
                }
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-indigo-800">{latest.message}</p>
    </div>
  );
}
