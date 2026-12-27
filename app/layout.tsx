import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import { LessonStateProvider } from "@/components/LessonState";
import { JourneyStateProvider } from "@/components/JourneyState";
import OfflineBoot from "@/components/offline/OfflineBoot";
import { IDENTITY } from "@/lib/identity";
import "./globals.css";

// Inter is downloaded at build time. Both fonts are served from our own domain (no request to Google from the teacher's browser).
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Source Serif 4, for large headings. SIL Open Font License: app/fonts/OFL.txt.
const serif = localFont({ src: "./fonts/source-serif-4.woff2", weight: "200 900", variable: "--font-serif", display: "swap" });

export const metadata: Metadata = {
  title: `${IDENTITY.brand}: ${IDENTITY.strapline}`,
  description:
    "Prototaip: membantu guru Sains Tingkatan 1–3 membawa kelestarian ke dalam pelajaran DSKP.",
};

// Bahasa Melayu is the default interface language (Round 1 mockups; owner to confirm in T00).
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ms" className={`${inter.variable} ${serif.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        <OfflineBoot />
        <JourneyStateProvider>
          <LessonStateProvider>{children}</LessonStateProvider>
        </JourneyStateProvider>
      </body>
    </html>
  );
}
