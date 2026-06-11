import { ReactNode } from "react";

interface MetadataGridProps {
  children: ReactNode;
}

export function MetadataGrid({ children }: MetadataGridProps) {
  return <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{children}</div>;
}

export default MetadataGrid;
