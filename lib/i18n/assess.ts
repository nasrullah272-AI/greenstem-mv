import type { Lang } from "./index";

/** Digital PBD assessment and the student performance report (SPEC 18.32). */
type Words = {
  title: string; startTitle: string; example: string; exampleText: string; paste: string; pasteHint: string; csv: string; csvText: string; use: string; none: string; cut: string; saved: string; open: string; remove: string; privacy: string;
  exampleLabel: string; school: string; className: string; date: string; subject: string; topic: string; science: string;
  no: string; name: string; tp: string; note: string; blank: string; set: string;
  rubric: string; rubricFull: string; pick: string; esd: string; mastery: string; judgement: string; evidence: string;
  summary: string; assessed: string; students: string; next: string; change: string;
  report: string; back: string; save: string; savedNow: string; notSaved: string; failed: string; export: string; print: string; remarks: string; remarksHint: string; records: string; chart: string; foot: string; unassessed: string; references: string; file: string;
};
export const ASSESS_TEXT: Record<Lang, Words> = {
  ms: {
    title: "Pentaksiran Murid — PBD–ESD", startTitle: "Senarai kelas", example: "Gunakan Kelas Contoh", exampleText: "30 murid rekaan dengan keputusan contoh", paste: "Taip atau tampal nama murid", pasteHint: "Satu nama pada setiap baris", csv: "Import fail CSV", csvText: "Hanya nama diambil", use: "Guna senarai ini", none: "Tiada nama ditemui. Semak fail atau taip satu nama pada setiap baris.", cut: "Had 60 murid. {n} nama terakhir tidak dimasukkan.", saved: "Rekod pada peranti ini", open: "Buka", remove: "Padam", privacy: "Nama dan rekod kekal pada peranti ini. Tiada apa-apa dihantar.",
    exampleLabel: "KELAS CONTOH: semua nama dan keputusan adalah rekaan", school: "Sekolah", className: "Kelas", date: "Tarikh pentaksiran", subject: "Mata pelajaran", topic: "Topik", science: "Sains",
    no: "Bil.", name: "Nama Murid", tp: "Tahap Penguasaan", note: "Catatan (pilihan)", blank: "Belum ditaksir", set: "TP{n} untuk {name}",
    rubric: "Rubrik PBD–ESD", rubricFull: "Lihat TP1 hingga TP6 bersama-sama", pick: "Tekan satu TP untuk membaca huraiannya.", esd: "Kompetensi kelestarian (ESD)", mastery: "Penguasaan Sains", judgement: "Guru yang menentukan TP, mengikut DSKP. Huraian ESD ialah panduan sokongan contoh.", evidence: "Bukti daripada rancangan ini",
    summary: "Ringkasan kelas", assessed: "{n} daripada {total} murid ditaksir", students: "murid", next: "Lihat Laporan Prestasi Murid", change: "Tukar kelas",
    report: "Laporan Prestasi Murid", back: "Kembali ke pentaksiran", save: "Simpan Rekod", savedNow: "Disimpan pada peranti ini", notSaved: "Belum disimpan", failed: "Tidak dapat disimpan pada pelayar ini. Gunakan Eksport Rekod.", export: "Eksport Rekod", print: "Cetak Laporan Prestasi Murid", remarks: "Ulasan guru (pilihan)", remarksHint: "Contoh: kekuatan kelas dan tindakan susulan", records: "Rekod setiap murid", chart: "Bilangan murid mengikut TP", foot: "Rekod PBD bilik darjah daripada prototaip GreenSTEM. Bukan format pelaporan rasmi KPM. TP bukan skor ESD.", unassessed: "Belum ditaksir", references: "Rujukan untuk dimuat turun", file: "rekod-pbd",
  },
  en: {
    title: "Student Assessment — PBD–ESD", startTitle: "Class list", example: "Use the Example Class", exampleText: "30 invented students with example results", paste: "Type or paste students' names", pasteHint: "One name on each line", csv: "Import a CSV file", csvText: "Only the names are read", use: "Use this list", none: "No names were found. Check the file, or type one name on each line.", cut: "The limit is 60 students. The last {n} names were left out.", saved: "Records on this device", open: "Open", remove: "Delete", privacy: "Names and records stay on this device. Nothing is sent.",
    exampleLabel: "EXAMPLE CLASS: every name and result is invented", school: "School", className: "Class", date: "Assessment date", subject: "Subject", topic: "Topic", science: "Science",
    no: "No.", name: "Student", tp: "Mastery level (TP)", note: "Note (optional)", blank: "Not assessed", set: "TP{n} for {name}",
    rubric: "PBD–ESD rubric", rubricFull: "See TP1 to TP6 together", pick: "Press a TP to read its description.", esd: "Sustainability competency (ESD)", mastery: "Science mastery", judgement: "The teacher decides the TP, following the DSKP. The ESD descriptions are illustrative support.", evidence: "Evidence from this plan",
    summary: "Class summary", assessed: "{n} of {total} students assessed", students: "students", next: "See the Student Performance Report", change: "Change the class",
    report: "Student Performance Report", back: "Back to the assessment", save: "Save Record", savedNow: "Saved on this device", notSaved: "Not saved yet", failed: "This browser could not save it. Use Export Record.", export: "Export Record", print: "Print the Student Performance Report", remarks: "Teacher's remarks (optional)", remarksHint: "For example: class strengths and follow-up", records: "Each student's record", chart: "Number of students at each TP", foot: "A classroom PBD record from the GreenSTEM prototype. Not an official KPM reporting format. A TP is not an ESD score.", unassessed: "Not assessed", references: "References to download", file: "pbd-record",
  },
};
