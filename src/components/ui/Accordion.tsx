"use client";

import { ReactNode, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface AccordionProps {
  className?: string;
  children: ReactNode;
}

interface AccordionItemProps {
  title: string;
  description?: string;
  defaultOpen?: boolean;
  children: ReactNode;
  className?: string;
}

export function Accordion({ className, children }: AccordionProps) {
  return <div className={cn("space-y-4", className)}>{children}</div>;
}

export function AccordionItem({ title, description, defaultOpen = false, children, className }: AccordionItemProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={cn("rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950", className)}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
      >
        <div>
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</p>
          {description ? <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p> : null}
        </div>
        {open ? <ChevronUp className="h-5 w-5 text-slate-500 dark:text-slate-300" /> : <ChevronDown className="h-5 w-5 text-slate-500 dark:text-slate-300" />}
      </button>
      {open ? <div className="border-t border-slate-200 px-6 py-5 dark:border-slate-800">{children}</div> : null}
    </div>
  );
}
