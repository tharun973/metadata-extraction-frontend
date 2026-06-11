import { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface CardProps {
  className?: string;
  children: ReactNode;
}

export function Card({ className, children }: CardProps) {
  return (
    <div className={cn("rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950", className)}>
      {children}
    </div>
  );
}

export function CardHeader({ className, children }: CardProps) {
  return <div className={cn("flex flex-col gap-2 border-b border-slate-200 px-6 py-5 dark:border-slate-800", className)}>{children}</div>;
}

export function CardTitle({ className, children }: CardProps) {
  return <h2 className={cn("text-lg font-semibold text-slate-900 dark:text-slate-100", className)}>{children}</h2>;
}

export function CardDescription({ className, children }: CardProps) {
  return <p className={cn("text-sm text-slate-600 dark:text-slate-400", className)}>{children}</p>;
}

export function CardContent({ className, children }: CardProps) {
  return <div className={cn("space-y-4 p-6", className)}>{children}</div>;
}
