import { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface MetadataField {
  label: string;
  value: ReactNode;
  highlight?: boolean;
}

interface MetadataCardProps {
  title: string;
  description?: string;
  fields: MetadataField[];
  className?: string;
}

export function MetadataCard({ title, description, fields, className }: MetadataCardProps) {
  return (
    <div className={cn("rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950", className)}>
      <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
        {description ? <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p> : null}
      </div>

      <div className="p-6 space-y-0">
        {fields.map((f) => (
          <div key={f.label} className="py-1">
            <div className="flex items-start justify-between gap-4">
              <div className={`${f.highlight ? "font-semibold text-slate-900 dark:text-slate-100" : "text-sm text-slate-500 dark:text-slate-400"}`}>
                {f.label}
              </div>
              <div className={`${f.highlight ? "text-slate-900 dark:text-slate-100" : "text-sm text-slate-700 dark:text-slate-100"} text-right`}>{f.value}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MetadataCard;
