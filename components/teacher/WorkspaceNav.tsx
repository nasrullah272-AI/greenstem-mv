"use client";

import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { ACTIONS } from "@/lib/teacher";
import { usePlan } from "../usePlan";

/** Pages that belong to CREATE, so that the menu shows where they are. */
const CREATE = ["/plan", "/project", "/programme", "/create", "/readiness", "/results"];

/** The one menu of the Teacher Workspace. With a plan open, CREATE leads to it; from the plan itself, to a new one. */
export default function WorkspaceNav({ lang, path }: { lang: Lang; path: string }) {
  const w = TEACHER_TEXT[lang];
  const plan = usePlan(lang);
  const onPlan = path === "/results" || path === "/project";
  return (
    <nav aria-label={w.nav} className="order-last w-full text-[0.94rem] sm:text-base lg:order-none lg:w-auto lg:flex-1" data-workspace-nav>
      <ul className="flex justify-between gap-x-3 lg:justify-start lg:gap-x-6">
        {ACTIONS.map((a) => {
          const here = a.id === "create" ? CREATE.includes(path) : path === a.path;
          return (
            <li key={a.id}>
              <Link href={a.id === "create" && plan.kind && !onPlan ? plan.href : plan.to(a.path)} aria-current={here ? "page" : undefined} className={`flex min-h-12 flex-col justify-center border-b-[3px] leading-tight no-underline ${here ? "border-teal" : "border-transparent hover:border-line"}`} data-nav={a.id}>
                <span className={`font-bold tracking-wide ${here ? "text-leaf" : "text-ink"}`}>{w.actions[a.id].word}</span>
                <span className="text-xs font-medium text-muted">{w.actions[a.id].tab}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
