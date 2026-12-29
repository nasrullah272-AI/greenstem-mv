"use client";

import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { OFFLINE_TEXT } from "@/lib/i18n/offline";
import { useOffline } from "./useOffline";

/** On every screen: the connection, and separately whether the offline content is ready. */
export default function StatusBar({ lang }: { lang: Lang }) {
  const t = OFFLINE_TEXT[lang];
  const { connection, pack } = useOffline();
  const dot = { online: "bg-teal", offline: "bg-[#a8441c]", checking: "bg-muted" }[connection];
  return (
    <Link href={lang === "en" ? "/offline?lang=en" : "/offline"} className="flex min-h-11 flex-wrap items-center gap-x-1.5 text-sm text-ink no-underline hover:underline" data-pack={pack.state}>
      <span role="status" data-connection={connection} className="flex items-center gap-2 font-semibold">
        <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${dot}`} />
        {t.connection[connection]}
      </span>
      <span className={pack.state === "ready" ? "text-muted" : "sr-only"}>{t.packShort[pack.state]}</span>
    </Link>
  );
}
