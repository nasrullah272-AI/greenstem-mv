import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { LessonStateProvider } from "@/components/LessonState";
import { JourneyStateProvider } from "@/components/JourneyState";
import OfflineBoot from "@/components/offline/OfflineBoot";
import { IDENTITY } from "@/lib/identity";
import "./globals.css";

// Fonts are downloaded at build time and served from our own domain (no request to Google from the teacher's browser).
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  title: `${IDENTITY.brand}: ${IDENTITY.strapline}`,
  description:
    "Prototaip: membantu guru Sains Tingkatan 1–3 membawa kelestarian ke dalam pelajaran DSKP.",
};

// Bahasa Melayu is the default interface language (Round 1 mockups; owner to confirm in T00).
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ms" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        <OfflineBoot />
        <JourneyStateProvider>
          <LessonStateProvider>{children}</LessonStateProvider>
        </JourneyStateProvider>
      </body>
    </html>
  );
}
