import { cn } from "@/lib/utils/cn";

interface SkeletonProps {
  className?: string;
  rows?: number;
  columns?: number;
}

export function Skeleton({ className, rows = 3, columns = 1 }: SkeletonProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: columns }).map((__, colIndex) => (
            <div key={colIndex} className="rounded-3xl bg-slate-100 p-6 shadow-sm">
              <div className="h-4 w-32 rounded-full bg-slate-200" />
              <div className="mt-4 space-y-3">
                <div className="h-3 rounded-full bg-slate-200" />
                <div className="h-3 rounded-full bg-slate-200 w-5/6" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
