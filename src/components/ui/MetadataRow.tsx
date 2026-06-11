import { ReactNode } from "react";

interface MetadataRowProps {
  label: string;
  value: ReactNode;
  highlight?: boolean;
}

export function MetadataRow({ label, value, highlight = false }: MetadataRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <div className={`text-sm ${highlight ? "font-semibold text-slate-900 dark:text-slate-100" : "text-sm text-slate-500 dark:text-slate-400"}`}>
        {label}
      </div>
      <div className={`text-sm text-right ${highlight ? "text-slate-900 dark:text-slate-100" : "text-slate-700 dark:text-slate-100"}`}>
        {value}
      </div>
    </div>
  );
}

export default MetadataRow;
