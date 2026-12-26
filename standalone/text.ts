import type { Lang } from "@/lib/i18n";

/** Wording used only by the standalone lesson, in both interface languages. */
export const STANDALONE_TEXT = {
  ms: {
    offlineTitle: "Salinan kendiri, luar talian.",
    offlineText: "Halaman ini berfungsi tanpa internet, laman web atau pemasangan. Tiada apa-apa dihantar atau disimpan.",
    version: "Versi",
    lessonLanguage: "Teks pelajaran ini dalam Bahasa Melayu.",
    needsInternet: "Perlu internet. Istilah carian untuk YouTube:",
    whatWorksTitle: "Fungsi luar talian dan dalam talian",
    worksOffline: "Berfungsi di sini, tanpa internet",
    offlineList: ["Rancangan pengajaran dan aktiviti keputusan", "Slaid pengajaran dan fail PowerPoint", "Lembaran kerja, rubrik dan panduan jawapan", "Cetak dan simpan sebagai PDF"],
    needsWebsite: "Perlu laman web GreenSTEM dan internet",
    onlineList: ["Menjana atau menjana semula pelajaran dengan AI", "Menyunting pelajaran", "Carian video YouTube"],
  },
  en: {
    offlineTitle: "Standalone offline copy.",
    offlineText: "This page works without the internet, the website or any installation. Nothing is sent or stored.",
    version: "Version",
    lessonLanguage: "The text of this lesson is in Bahasa Melayu.",
    needsInternet: "Needs the internet. Search terms for YouTube:",
    whatWorksTitle: "What works offline and online",
    worksOffline: "Works here, without the internet",
    offlineList: ["Lesson plan and decision task", "Teaching slides and the PowerPoint file", "Worksheet, rubric and answer guide", "Print and save as PDF"],
    needsWebsite: "Needs the GreenSTEM website and the internet",
    onlineList: ["Generating or regenerating a lesson with AI", "Editing the lesson", "YouTube video search"],
  },
} satisfies Record<Lang, unknown>;
