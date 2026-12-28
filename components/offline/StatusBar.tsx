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
    <div className="flex flex-wrap items-center gap-x-4 text-sm leading-tight lg:block">
      <p role="status" data-connection={connection} className="flex items-center gap-2 font-semibold">
        <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${dot}`} />
        {t.connection[connection]}
      </p>
      <Link href={lang === "en" ? "/offline?lang=en" : "/offline"} className="flex min-h-6 items-center text-muted underline" data-pack={pack.state}>
        {t.packShort[pack.state]}
      </Link>
    </div>
  );
}
