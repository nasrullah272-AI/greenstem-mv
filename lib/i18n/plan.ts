import type { ArrangementId } from "../mobilise";
import type { Lang } from "./index";

/** One teacher journey (SPEC 18.30): the words that join the four pillars. */
type Words = {
  current: string; project: string; back: string; resume: string;
  carry: string;
  full: string; start: string;
  semak: string; ubah: string;
  access: { have: Record<"have" | "need" | "instead" | "skip", string>; basics: string; all: string; some: string; special: string; borrow: string; borrowed: string; useOwn: string; toOwn: string; toBorrow: string; copy: string; next: string; skip: string; none: string; status: string };
  connect: { question: string; suggested: string; modes: Record<ArrangementId, [string, string]>; choose: string; chosen: string; none: string; noneText: string; candidates: string; candidatesNote: string; noCandidates: string; planFirst: string };
  review: { title: string; use: string; compare: string; change: string; keep: string; original: string; adapted: string; manualTitle: string; manualText: string; manualUse: string; undone: string };
  final: { badge: string; withGuide: string; original: string; ready: string; keptNote: string; added: string; editNote: string; manual: string; copyManual: string; enrichment: string; before: string; during: string; after: string; instead: string; print: string; weeks: string; thisWeek: string; extraTime: string };
  measure: { title: string };
  empty: { title: string; text: string; lesson: string; eco: string; project: string; plan: string; saved: string };
};
export const PLAN_TEXT: Record<Lang, Words> = {
  ms: {
    current: "Rancangan semasa", project: "Projek empat minggu", back: "Kembali ke rancangan", resume: "Sambung rancangan",
    carry: "Guna pilihan yang saya buat tadi",
    full: "Bahan penuh: panduan, lembaran kerja, pentaksiran, cetak", start: "Mula mengajar",
    semak: "Sesuaikan ikut kelas saya", ubah: "Ubah pilihan",
    access: { have: { have: "Ada", need: "Perlu dapatkan", instead: "Guna ganti", skip: "Tidak perlu" }, basics: "Barang asas sudah ada di sekolah?", all: "Ya, semua ada", some: "Ada yang kurang", special: "Mahu guna alat khusus? Pilihan sahaja.", borrow: "Pinjam", borrowed: "Akan dipinjam", useOwn: "Guna alat sekolah", toOwn: "Sekolah sudah ada alat ini", toBorrow: "Tukar kepada pinjam", copy: "Salin permohonan pinjaman", next: "Seterusnya", skip: "Langkau", none: "Tiada alat khusus disyorkan untuk topik ini. Kit cadangan dibina untuk siasatan haba.", status: "Ketersediaan" },
    connect: { question: "Siapa akan menyoal idea murid?", suggested: "Disyorkan", modes: { expertToSchool: ["Jemput Pakar ke Sekolah", "Pakar menyoal reka bentuk dan data murid."], schoolToExpert: ["Lawatan Pendidikan", "Murid melihat teknologi lestari yang sebenar."], remote: ["Kolaborasi Maya", "Soal jawab dalam talian, tanpa perjalanan."] }, choose: "Pilih", chosen: "Dipilih", none: "Tidak perlu pakar", noneText: "Cikgu dan rakan sekelas", candidates: "Siapa yang boleh dihubungi?", candidatesNote: "Pilihan. Tiada ketersediaan disahkan dan tiada apa-apa dihantar.", noCandidates: "Katalog prototaip belum mempunyai calon untuk topik ini. Cadangan kepakaran masih boleh digunakan.", planFirst: "Rancang PdP" },
    review: { title: "Rancangan cikgu akan jadi begini", use: "Gunakan Rancangan Ini", compare: "Semak perubahan", change: "Ubah pilihan", keep: "Kekalkan rancangan asal", original: "Rancangan asal", adapted: "Rancangan yang disesuaikan", manualTitle: "Penyesuaian manual", manualText: "Pelajaran ini tiada templat penyesuaian. Aktivitinya tidak akan diubah secara automatik. Panduan ini akan disertakan bersama rancangan cikgu.", manualUse: "Sertakan Panduan Ini", undone: "Semua pilihan telah dibuang. Rancangan akan kembali kepada yang asal." },
    final: { badge: "Rancangan PdP Lengkap", withGuide: "Rancangan asal dengan panduan penyesuaian", original: "Rancangan asal", ready: "Disesuaikan mengikut pilihan cikgu", keptNote: "Rancangan asal dikekalkan.", added: "Yang disesuaikan", editNote: "Suntingan dibuat pada rancangan asal. Aktiviti yang ditambah kekal.", manual: "Panduan penyesuaian. Belum dimasukkan ke dalam aktiviti.", copyManual: "Salin panduan", enrichment: "Sesi tambahan", before: "Sebelum lawatan", during: "Semasa lawatan", after: "Selepas lawatan", instead: "Jika tidak dapat dibuat", print: "Cetak rancangan projek", weeks: "Rancangan empat minggu", thisWeek: "Aktiviti murid minggu ini", extraTime: "Masa tambahan: kira-kira 90 minit di tapak, tidak termasuk perjalanan. Tiada minggu ditambah." },
    measure: { title: "Bukti untuk rancangan ini" },
    empty: { title: "Belum ada rancangan yang dibuka", text: "Rancangan disimpan dalam tab ini sahaja. Ia hilang apabila halaman dimuat semula, melainkan cikgu menyimpannya pada peranti.", lesson: "Cool School", eco: "Cool School: edisi Eco-Schools Energy", project: "Projek empat minggu", plan: "Rancang PdP baharu", saved: "Pelajaran yang disimpan" },
  },
  en: {
    current: "Current plan", project: "Four-week project", back: "Back to the plan", resume: "Continue your plan",
    carry: "Use the choices I made earlier",
    full: "Full materials: guide, worksheet, assessment, print", start: "Start teaching",
    semak: "Adapt it to my class", ubah: "Change choices",
    access: { have: { have: "Have it", need: "Need to get", instead: "Use a substitute", skip: "Not needed" }, basics: "Are the basics already at school?", all: "Yes, all of it", some: "Something is missing", special: "Use a specialist instrument? Optional.", borrow: "Borrow", borrowed: "To be borrowed", useOwn: "Use the school's own", toOwn: "Our school has this", toBorrow: "Change to borrowing", copy: "Copy a loan request", next: "Next", skip: "Skip", none: "No specialist equipment is suggested for this topic. The proposed kit was designed for heat investigations.", status: "Availability" },
    connect: { question: "Who will question the students' ideas?", suggested: "Suggested", modes: { expertToSchool: ["Invite an Expert to School", "An expert questions students' designs and data."], schoolToExpert: ["Educational Visit", "Students see real sustainable technology."], remote: ["Virtual Collaboration", "Questions and answers online, with no travel."] }, choose: "Choose", chosen: "Chosen", none: "No expert needed", noneText: "The teacher and classmates", candidates: "Who could you contact?", candidatesNote: "Optional. No availability is confirmed and nothing is sent.", noCandidates: "The prototype catalogue has no candidate for this topic yet. The suggested expertise still applies.", planFirst: "Plan a lesson" },
    review: { title: "Your plan will look like this", use: "Use This Learning Plan", compare: "Review the changes", change: "Change choices", keep: "Keep the original plan", original: "Original plan", adapted: "Adapted plan", manualTitle: "Manual adaptation", manualText: "This lesson has no adaptation template. Its activities will not be changed automatically. This guidance will be kept with your plan.", manualUse: "Keep This Guidance", undone: "Every choice has been removed. The plan will go back to the original." },
    final: { badge: "Complete Learning Plan", withGuide: "Original plan with adaptation guidance", original: "Original plan", ready: "Adapted to your choices", keptNote: "The original plan is kept.", added: "What was adapted", editNote: "Edits are made to the original plan. The added activities stay.", manual: "Adaptation guidance. Not yet part of the activities.", copyManual: "Copy the guidance", enrichment: "Extra session", before: "Before the visit", during: "During the visit", after: "After the visit", instead: "If it cannot happen", print: "Print the project plan", weeks: "Four-week plan", thisWeek: "Students this week", extraTime: "Extra time: about 90 minutes on site, not counting travel. No week is added." },
    measure: { title: "Evidence for this plan" },
    empty: { title: "No plan is open", text: "A plan is kept in this tab only. Reloading the page clears it, unless you save it on this device.", lesson: "Cool School", eco: "Cool School: Eco-Schools Energy edition", project: "Four-week project", plan: "Plan a new lesson", saved: "Saved lessons" },
  },
};
