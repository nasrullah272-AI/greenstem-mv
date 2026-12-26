"use client";

import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { OFFLINE_TEXT } from "@/lib/i18n/offline";

/** Shown in place of a failed AI request: why it is off, and what still works. */
export default function AiOfflineNotice({ lang, short }: { lang: Lang; short?: boolean }) {
  const t = OFFLINE_TEXT[lang];
  return (
    <div role="status" className="rounded-lg border border-[#f1d79a] bg-sun-soft p-4 text-sm text-sun-ink">
      {short ? (
        <p>{t.aiOfflineShort}</p>
      ) : (
        <>
          <p className="font-bold">{t.aiOfflineTitle}</p>
          <p className="mt-1">{t.aiOffline}</p>
          <Link href={lang === "en" ? "/offline?lang=en" : "/offline"} className="mt-2 inline-flex min-h-11 items-center font-semibold underline">
            {t.openOffline}
          </Link>
        </>
      )}
    </div>
  );
}
