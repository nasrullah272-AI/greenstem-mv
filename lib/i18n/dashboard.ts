import type { Lang } from "./index";

/** The few words on the Sustainability Performance dashboard (SPEC 18.27). The long wording stays in the folded table. */
type Words = {
  gauges: string; targetShort: string; noTarget: string; pick: string; below: string; trend: string; quarter: string; action: string;
  learning: string; before: string; after: string; prep: string; minutes: string; prepGoal: string; areas: string;
  cost: Record<"none" | "trial" | "simulation", string>; total: string; spent: string;
  parts: { equipment: string; basic: string; maintenance: string; service: string; consumables: string };
  budget: { equipment: string; operations: string; training: string; evaluation: string; reserve: string };
  capacity: string; used: string; free: string; met: string; capacityNote: string; empty: string; details: string; usage: string;
};
export const DASHBOARD_TEXT: Record<Lang, Words> = {
  ms: {
    gauges: "Perkhidmatan alat", targetShort: "Sasaran {n}%", noTarget: "Tiada sasaran tetap", pick: "Pilih tolok untuk melihat trend", below: "Teal: pada sasaran cadangan. Oren: belum mencapainya.", trend: "Trend suku tahun (%)", quarter: "S{n}", action: "Tindakan",
    learning: "Kompetensi murid", before: "Sebelum", after: "Selepas", prep: "Masa penyediaan guru", minutes: "{n} min", prepGoal: "Sasaran", areas: "Permintaan dipenuhi mengikut kawasan",
    cost: { none: "Perbelanjaan perintis yang dirancang", trial: "Perbelanjaan perintis yang dirancang", simulation: "Ke mana kos tahun pertama pergi" }, total: "Jumlah", spent: "Dibelanjakan (rekaan): {n}",
    parts: { equipment: "Kit khusus", basic: "Pek asas", maintenance: "Penyelenggaraan", service: "Perkhidmatan hab", consumables: "Bahan habis guna" },
    budget: { equipment: "Alat", operations: "Operasi dan penyelenggaraan", training: "Latihan dan platform", evaluation: "Penilaian", reserve: "Bahan dan luar jangka" },
    capacity: "Kapasiti dirancang: dua kit, enam sekolah, 12 minggu", used: "Slot digunakan", free: "Slot lebihan", met: "Permintaan dipenuhi", capacityNote: "Cukup-cukup: tiada pinjaman lebihan jika kit rosak.", empty: "Belum diukur", details: "Semua butiran: garis dasar, sasaran, sumber dan pelapor", usage: "Mengapa 100% bermakna tiada ruang kelewatan",
  },
  en: {
    gauges: "Equipment service", targetShort: "Target {n}%", noTarget: "No fixed target", pick: "Choose a gauge to see its trend", below: "Teal: at the proposed target. Orange: not yet there.", trend: "Quarterly trend (%)", quarter: "Q{n}", action: "Action",
    learning: "Student competencies", before: "Before", after: "After", prep: "Teacher preparation time", minutes: "{n} min", prepGoal: "Target", areas: "Requests met by area",
    cost: { none: "Planned pilot spending", trial: "Planned pilot spending", simulation: "Where first-year cost goes" }, total: "Total", spent: "Spent (invented): {n}",
    parts: { equipment: "Specialist kits", basic: "Basic packs", maintenance: "Maintenance", service: "Hub service", consumables: "Consumables" },
    budget: { equipment: "Equipment", operations: "Operations and maintenance", training: "Training and platform", evaluation: "Evaluation", reserve: "Consumables and contingency" },
    capacity: "Planned capacity: two kits, six schools, 12 weeks", used: "Slots used", free: "Spare slots", met: "Requests met", capacityNote: "Only just enough: no spare loan if a kit fails.", empty: "Not yet measured", details: "Every detail: baseline, target, source and reporter", usage: "Why 100% means there is no room for delay",
  },
};
