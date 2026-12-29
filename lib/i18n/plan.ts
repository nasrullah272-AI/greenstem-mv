import type { ArrangementId } from "../mobilise";
import type { Lang } from "./index";

/** One teacher journey (SPEC 18.32): Plan, Equipment, Experts, Complete plan, Assess, Report. */
type Words = {
  resume: string; start: string;
  approach: { title: string; lesson: [string, string, string]; project: [string, string, string]; choose: string; onlyHeat: string; form: string; failed: string };
  access: { have: Record<"have" | "need" | "instead" | "skip", string>; basics: string; all: string; some: string; special: string; borrow: string; borrowed: string; useOwn: string; toOwn: string; toBorrow: string; how: string; steps: string[]; demo: string; pick: string; copy: string; next: string; skip: string; none: string; status: string };
  connect: { suggested: string; list: string; modes: Record<ArrangementId, [string, string]>; choose: string; chosen: string; activity: string; real: string; invented: string; how: string; generic: string; planFirst: string; next: string; skip: string };
  complete: {
    lesson: string; project: string; objectives: string; curriculum: string; sample: string; activities: string; weeks: string; notes: string; noNotes: string; updated: string; toKit: string; skipKit: string; teacher: string; students: string; equipment: string; prepare: string; safety: string;
    experts: string; noExpert: string; change: string; materials: string; slides: string; worksheet: string; guide: string; rubric: string; assess: string; evidence: string; deliverable: string; print: string; edit: string; other: string; next: string; science: string; bm: string;
  };
  final: { editNote: string; manual: string; copyManual: string; added: string; enrichment: string; before: string; during: string; after: string; instead: string; extraTime: string };
  empty: { title: string; text: string; lesson: string; project: string; plan: string; saved: string };
};
export const PLAN_TEXT: Record<Lang, Words> = {
  ms: {
    resume: "Sambung rancangan", start: "Mula mengajar",
    approach: {
      title: "Pilih pendekatan",
      lesson: ["Rancangan Pengajaran Harian", "", "Satu topik. 120 minit."],
      project: ["Projek (PBL)", "", "Satu masalah sebenar. Empat minggu."],
      choose: "Pilih", onlyHeat: "Projek hanya ada untuk topik Haba dan suhu.", form: "Dibina dengan AI. Perlu internet.", failed: "Rancangan ini tidak dapat dibuka sekarang.",
    },
    access: {
      have: { have: "Ada", need: "Perlu dapatkan", instead: "Guna ganti", skip: "Tidak perlu" }, basics: "Barang asas", all: "Semua ada", some: "Ada yang kurang", special: "Alat khas (pilihan)",
      borrow: "Pinjam", borrowed: "Pinjam", useOwn: "Alat sekolah", toOwn: "Sekolah sudah ada", toBorrow: "Tukar kepada pinjam",
      how: "Cara Meminjam Peralatan", steps: ["Pilih alat.", "Salin dan hantar permohonan.", "Guna sehingga tiga minggu, kemudian pulangkan."], demo: "Contoh sahaja. Hab KitShare Contoh, kitshare@example.com (rekaan).", pick: "Pilih satu alat dahulu.",
      copy: "Salin permohonan", next: "Seterusnya: Pakar", skip: "Tidak perlu pakar", none: "Tiada alat khas diperlukan.", status: "Ketersediaan",
    },
    connect: {
      suggested: "Pakar yang sesuai", list: "Senarai cadangan",
      modes: { expertToSchool: ["Jemput Pakar ke Sekolah", "Pakar datang ke kelas."], schoolToExpert: ["Lawatan Pendidikan", "Murid melawat tempat sebenar."], remote: ["Kolaborasi Maya", "Berbincang dalam talian."] },
      choose: "Pilih", chosen: "Dipilih", activity: "Aktiviti murid", real: "Organisasi sebenar, belum dihubungi", invented: "Contoh rekaan", how: "Cara menghubungi", generic: "Tanya PPD, IPT atau agensi berdekatan.", planFirst: "Rancang PdP dahulu",
      next: "Lihat Rancangan Dikemas Kini", skip: "Tidak perlu pakar",
    },
    complete: {
      lesson: "Rancangan Pengajaran Harian", project: "Rancangan Projek (PBL)", objectives: "Objektif pembelajaran", curriculum: "Kurikulum", sample: "Rekod sampel, bukan DSKP rasmi", activities: "Aktiviti", weeks: "Aktiviti mingguan", notes: "Tunjuk nota guru", noNotes: "Sembunyi nota guru", updated: "Peralatan dan pakar pilihan cikgu sudah dimasukkan.", toKit: "Seterusnya: Peralatan", skipKit: "Terus ke pentaksiran", teacher: "Guru", students: "Murid", equipment: "Peralatan dan bahan", prepare: "Sediakan sebelum kelas", safety: "Keselamatan",
      experts: "Khidmat pakar", noExpert: "Tiada pakar dipilih.", change: "Ubah", materials: "Bahan mengajar", slides: "Buka slaid", worksheet: "Cetak lembaran kerja", guide: "Cetak panduan guru", rubric: "Cetak rubrik", assess: "Apa yang ditaksir", evidence: "Bukti", deliverable: "Hasil murid", print: "Cetak rancangan", edit: "Sunting, simpan dan muat turun", other: "Tukar pendekatan",
      next: "Seterusnya: Taksir Murid", science: "Merancang ujian adil, mengukur suhu dan menerangkan pemindahan haba daripada data sendiri.", bm: "Kandungan pelajaran dalam Bahasa Melayu.",
    },
    final: { editNote: "Suntingan dibuat pada rancangan asal. Aktiviti yang ditambah kekal.", manual: "Cadangan untuk dimasukkan oleh guru", copyManual: "Salin cadangan", added: "Yang disesuaikan", enrichment: "Sesi tambahan", before: "Sebelum lawatan", during: "Semasa lawatan", after: "Selepas lawatan", instead: "Jika tidak dapat dibuat", extraTime: "Lawatan menambah kira-kira 90 minit di tapak, tidak termasuk perjalanan. Tiada minggu ditambah." },
    empty: { title: "Belum ada rancangan yang dibuka", text: "Mulakan rancangan baharu atau buka contoh.", lesson: "Buka contoh Rancangan Harian", project: "Buka contoh Projek (PBL)", plan: "Rancang PdP", saved: "Pelajaran yang disimpan" },
  },
  en: {
    resume: "Continue your plan", start: "Start teaching",
    approach: {
      title: "Choose your approach",
      lesson: ["Daily Lesson Plan", "", "One topic. 120 minutes."],
      project: ["Project (PBL)", "", "One real problem. Four weeks."],
      choose: "Choose", onlyHeat: "The project covers Heat and temperature only.", form: "Made with AI. Needs the internet.", failed: "This plan is not available here at the moment.",
    },
    access: {
      have: { have: "Have it", need: "Need to get", instead: "Use a substitute", skip: "Not needed" }, basics: "Basic items", all: "We have everything", some: "Something is missing", special: "Special equipment (optional)",
      borrow: "Borrow", borrowed: "Borrow", useOwn: "School's own", toOwn: "Our school has this", toBorrow: "Change to borrowing",
      how: "How to Borrow Equipment", steps: ["Choose the equipment.", "Copy and send the request.", "Use it for up to three weeks, then return it."], demo: "Example only. Example KitShare Hub, kitshare@example.com (invented).", pick: "Choose one item first.",
      copy: "Copy the request", next: "Next: Experts", skip: "No expert needed", none: "No special equipment is needed.", status: "Availability",
    },
    connect: {
      suggested: "Suitable expert", list: "Suggestions",
      modes: { expertToSchool: ["Invite an Expert to School", "An expert comes to the class."], schoolToExpert: ["Educational Visit", "Students visit a real place."], remote: ["Virtual Collaboration", "Talk online."] },
      choose: "Choose", chosen: "Chosen", activity: "Student activity", real: "Real organisation, not contacted yet", invented: "Invented example", how: "How to make contact", generic: "Ask your district office, a university or an agency nearby.", planFirst: "Plan a lesson first",
      next: "See the Updated Plan", skip: "No expert needed",
    },
    complete: {
      lesson: "Daily Lesson Plan", project: "Project Plan (PBL)", objectives: "Learning objectives", curriculum: "Curriculum", sample: "Sample record, not official DSKP", activities: "Activities", weeks: "Weekly activities", notes: "Show teacher's notes", noNotes: "Hide teacher's notes", updated: "Your equipment and expert choices are included.", toKit: "Next: Equipment", skipKit: "Go straight to assessment", teacher: "Teacher", students: "Students", equipment: "Equipment and materials", prepare: "Prepare before class", safety: "Safety",
      experts: "Expert support", noExpert: "No expert chosen.", change: "Change", materials: "Teaching materials", slides: "Open the slides", worksheet: "Print the worksheet", guide: "Print the teacher's guide", rubric: "Print the rubric", assess: "What to assess", evidence: "Evidence", deliverable: "Student work", print: "Print the plan", edit: "Edit, save and download", other: "Change the approach",
      next: "Next: Assess Students", science: "Plan a fair test, measure temperature and explain heat transfer from their own data.", bm: "The lesson content is in Bahasa Melayu.",
    },
    final: { editNote: "Edits are made to the original plan. The added activities stay.", manual: "Suggestions for the teacher to add", copyManual: "Copy the suggestions", added: "What was adapted", enrichment: "Extra session", before: "Before the visit", during: "During the visit", after: "After the visit", instead: "If it cannot happen", extraTime: "The visit adds about 90 minutes on site, not counting travel. No week is added." },
    empty: { title: "No plan is open", text: "Start a new plan or open an example.", lesson: "Open the Daily Lesson Plan example", project: "Open the Project (PBL) example", plan: "Plan a new lesson", saved: "Saved lessons" },
  },
};
