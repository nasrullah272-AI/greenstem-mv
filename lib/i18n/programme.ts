import type { Lang } from "./index";

/** Headings around a prepared lesson that uses a school programme (SPEC 18.24). The lesson's own words are in data/. */
type Words = { title: string; cycle: string; steps: string; uses: string; have: string; without: string; stage: string; outcomes: string; outputs: string; learning: string; environment: string; reference: string; read: string; differs: string };
export const PROGRAMME_TEXT: Record<Lang, Words> = {
  ms: { title: "Kaitan dengan program sekolah", cycle: "Kitaran berterusan", steps: "Langkah program dalam pelajaran ini", uses: "Gunakan apa yang sudah ada", have: "Jika ada", without: "Jika tiada", stage: "Peringkat", outcomes: "Tiga hasil yang berbeza", outputs: "Aktiviti program", learning: "Pembelajaran murid", environment: "Kesan alam sekitar sebenar", reference: "Rujukan", read: "dibaca", differs: "Pelajaran ini menggunakan rekod program sekolah. Lihat tab Panduan untuk cara menggunakannya." },
  en: { title: "Link with the school's programme", cycle: "A continuous cycle", steps: "Programme steps in this lesson", uses: "Use what you already have", have: "If you have it", without: "If you do not", stage: "Stage", outcomes: "Three different results", outputs: "Programme activities", learning: "Student learning", environment: "Real environmental effect", reference: "Reference", read: "read", differs: "This lesson uses the school's programme records. See the teaching guide tab for how to use them." },
};
