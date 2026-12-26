"use client";

import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { OFFLINE_TEXT } from "@/lib/i18n/offline";
import { useOffline } from "./useOffline";

/** On every screen: the connection, and separately whether the offline content is ready. */
export default function StatusBar({ lang }: { lang: Lang }) {
  const t = OFFLINE_TEXT[lang];
  const { connection, pack } = useOffline();
  const dot = { online: "bg-leaf", offline: "bg-[#b3261e]", checking: "bg-muted" }[connection];
  return (
    <div className="border-b border-line bg-brand-soft text-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-1 px-6 py-1.5">
        <p role="status" data-connection={connection} className="flex items-center gap-2 font-semibold">
          <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${dot}`} />
          {t.connection[connection]}
        </p>
        <p data-pack={pack.state}>{t.packShort[pack.state]}</p>
        <Link href={lang === "en" ? "/offline?lang=en" : "/offline"} className="flex min-h-9 items-center font-semibold text-brand underline sm:ml-auto">
          {t.nav}
        </Link>
      </div>
    </div>
  );
}
