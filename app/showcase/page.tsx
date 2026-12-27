import type { Metadata } from "next";
import Showcase from "@/components/showcase/Showcase";
import { parseLang } from "@/lib/i18n";

// Product Showcase (V3.1): three minutes, one teacher's day. It sends nothing unless the presenter asks the AI.
export const metadata: Metadata = { title: "Tayangan · GreenSTEM" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ShowcasePage({ searchParams }: Props) {
  return <Showcase lang={parseLang((await searchParams).lang)} />;
}
