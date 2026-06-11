import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Metadata Extraction - Metadata Extraction Platform",
  description: "Extract metadata from files and URLs",
};

export default function ExtractionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
