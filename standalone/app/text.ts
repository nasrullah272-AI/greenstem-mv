import type { Lang } from "@/lib/i18n";

/** Wording used only by the standalone copy of the whole journey. */
type Words = { status: string; what: string; noSave: string; aiTitle: string; ai: string; whatTitle: string; works: string; worksList: string[]; needs: string; needsList: string[]; needsNote: string; version: string; missing: string };
export const APP_TEXT: Record<Lang, Words> = {
  ms: {
    status: "Salinan kendiri. Berfungsi tanpa internet.",
    what: "Apa yang berfungsi luar talian",
    noSave: "Salinan ini tidak menyimpan pelajaran. Suntingan hilang apabila halaman dimuat semula. Untuk menyimpan, cetak atau muat turun PowerPoint.",
    aiTitle: "AI tidak berfungsi dalam salinan ini",
    ai: "Penjanaan AI memerlukan laman web GreenSTEM dan internet. Pelajaran sedia, slaid, lembaran kerja, rubrik dan semua peraturan pengiraan berfungsi di sini.",
    whatTitle: "Apa yang berfungsi luar talian",
    works: "Berfungsi di sini, tanpa internet",
    worksList: ["Ruang Kerja Guru, projek empat minggu dan tayangan 3 minit", "Pelajaran sedia, slaid, lembaran kerja, rubrik dan panduan jawapan", "Pentaksiran TP dan laporan kelas. Rekod disimpan dalam pelayar ini apabila cikgu menekan Simpan Rekod", "Eksport PowerPoint, cetak dan simpan sebagai PDF", "Kesediaan Bilik Darjah, kit, panduan alatan dan LocalConnect (peraturan tetap, bukan AI)", "PBD–ESD Toolkit: panduan guru, instrumen PBD dan contoh evidens", "Ruang KPM: gambaran, prestasi, simulator What-if dan tadbir urus"],
    needs: "Perlu laman web dan internet",
    needsList: ["Menjana atau menjana semula pelajaran dengan AI", "Pautan ke laman organisasi rujukan", "Carian video YouTube", "Label QR"],
    needsNote: "Penjanaan AI tidak pernah berfungsi luar talian. Pelajaran sedia di sini telah dijana lebih awal dan perlu disemak oleh guru.",
    version: "Versi",
    missing: "Halaman ini tiada dalam salinan kendiri.",
  },
  en: {
    status: "Standalone copy. Works without the internet.",
    what: "What works offline",
    noSave: "This copy does not save lessons. Edits are lost when the page is reloaded. To keep them, print or download the PowerPoint.",
    aiTitle: "AI does not work in this copy",
    ai: "AI generation needs the GreenSTEM website and the internet. The ready-made lesson, slides, worksheet, rubric and all the calculation rules work here.",
    whatTitle: "What works offline",
    works: "Works here, without the internet",
    worksList: ["The Teacher Workspace, the four-week project and the 3-minute showcase", "The ready-made lesson, slides, worksheet, rubric and answer guide", "TP assessment and the class report. Records are saved in this browser when you press Save Record", "PowerPoint export, printing and saving as PDF", "Classroom Readiness, kits, equipment guides and LocalConnect (fixed rules, not AI)", "The PBD–ESD Toolkit: teacher guide, PBD instruments and learning evidence", "The KPM Workspace: overview, performance, What-if and governance"],
    needs: "Needs the website and the internet",
    needsList: ["Generating or regenerating a lesson with AI", "Links to the websites of reference organisations", "YouTube video search", "QR labels"],
    needsNote: "AI generation never works offline. The ready-made lesson here was generated earlier and must be reviewed by a teacher.",
    version: "Version",
    missing: "This page is not in the standalone copy.",
  },
};
