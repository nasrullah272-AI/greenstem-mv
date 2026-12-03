import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LessonStateProvider } from "@/components/LessonState";
import "./globals.css";

export const metadata: Metadata = {
  title: "GreenSTEM: Pembina Pelajaran Sains Lestari",
  description:
    "Prototaip: membantu guru Sains Tingkatan 1–3 membawa kelestarian ke dalam pelajaran DSKP.",
};

// Bahasa Melayu is the default interface language (Round 1 mockups; owner to confirm in T00).
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ms">
      <body className="min-h-screen font-sans antialiased">
        <LessonStateProvider>{children}</LessonStateProvider>
      </body>
    </html>
  );
}
