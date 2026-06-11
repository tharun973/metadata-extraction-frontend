import type { Metadata } from "next";
import { MainLayout } from "@/components/layout/MainLayout";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Metadata Extraction Platform",
  description: "Extract and manage metadata from files efficiently",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <MainLayout>{children}</MainLayout>
      </body>
    </html>
  );
}
