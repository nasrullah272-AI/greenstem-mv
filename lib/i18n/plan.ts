import type { ArrangementId } from "../mobilise";
import type { Lang } from "./index";

/** One teacher journey (SPEC 18.32): Plan, Equipment, Experts, Complete plan, Assess, Report. */
type Words = {
  resume: string; start: string;
  approach: { title: string; lesson: [string, string, string]; project: [string, string, string]; choose: string; onlyHeat: string; form: string; failed: string };
  access: { have: Record<"have" | "need" | "instead" | "skip", string>; basics: string; all: string; some: string; special: string; borrow: string; borrowed: string; useOwn: string; toOwn: string; toBorrow: string; how: string; steps: string[]; demo: string; pick: string; copy: string; next: string; skip: string; none: string; status: string };
  connect: { suggested: string; modes: Record<ArrangementId, [string, string]>; choose: string; chosen: string; activity: string; real: string; invented: string; how: string; generic: string; planFirst: string; next: string; skip: string };
  complete: {
    lesson: string; project: string; objectives: string; curriculum: string; sample: string; activities: string; weeks: string; teacher: string; students: string; equipment: string; prepare: string; safety: string;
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
      lesson: ["Lesson Plan", "Pelajaran Berfokus", "Satu topik. 120 minit."],
      project: ["PBL", "Projek ESD Berpandu", "Satu masalah sebenar. Empat minggu."],
      choose: "Pilih", onlyHeat: "Contoh projek tersedia untuk topik Haba dan suhu.", form: "Draf baharu dengan AI. Perlukan internet.", failed: "Rancangan ini tidak tersedia di sini sekarang.",
    },
    access: {
      have: { have: "Ada", need: "Perlu dapatkan", instead: "Guna ganti", skip: "Tidak perlu" }, basics: "Barang asas untuk aktiviti ini", all: "Semua ada di sekolah", some: "Ada yang kurang", special: "Alat khusus yang disyorkan",
      borrow: "Guna alat ini", borrowed: "Akan dipinjam", useOwn: "Guna alat sekolah", toOwn: "Sekolah sudah ada alat ini", toBorrow: "Tukar kepada pinjam",
      how: "Cara Meminjam Peralatan", steps: ["Pilih alat di atas.", "Salin permohonan dan hantar kepada hab KitShare.", "Ambil kit, guna sehingga tiga minggu, kemudian pulangkan."], demo: "Perkhidmatan demonstrasi. Hab KitShare Contoh, kitshare@example.com (rekaan).", pick: "Pilih sekurang-kurangnya satu alat untuk melihat permohonan.",
      copy: "Salin permohonan", next: "Teruskan ke LocalConnect", skip: "Langkau ke rancangan lengkap", none: "Tiada alat khusus diperlukan untuk aktiviti ini.", status: "Ketersediaan",
    },
    connect: {
      suggested: "Kepakaran disyorkan",
      modes: { expertToSchool: ["Jemput Pakar ke Sekolah", "Pakar menyoal reka bentuk dan data murid."], schoolToExpert: ["Lawatan Pendidikan", "Murid melihat teknologi lestari yang sebenar."], remote: ["Kolaborasi Maya", "Soal jawab dalam talian, tanpa perjalanan."] },
      choose: "Pilih", chosen: "Dipilih", activity: "Aktiviti murid", real: "Organisasi sebenar. Belum dihubungi.", invented: "Contoh rekaan", how: "Cara menghubungi", generic: "Cari pakar tempatan dalam bidang ini melalui PPD, IPT atau agensi berdekatan.", planFirst: "Rancang PdP dahulu",
      next: "Lihat Rancangan PdP Lengkap", skip: "Langkau Khidmat Pakar",
    },
    complete: {
      lesson: "Rancangan Pengajaran Lengkap", project: "Rancangan Projek Lengkap", objectives: "Objektif pembelajaran", curriculum: "Kurikulum", sample: "Rekod sampel, bukan DSKP rasmi", activities: "Aktiviti pengajaran", weeks: "Aktiviti mingguan", teacher: "Guru", students: "Murid", equipment: "Peralatan dan bahan", prepare: "Sediakan sebelum kelas", safety: "Keselamatan",
      experts: "Khidmat pakar", noExpert: "Tiada pakar dipilih. Guru dan rakan sekelas memberi maklum balas.", change: "Ubah", materials: "Bahan mengajar", slides: "Buka slaid", worksheet: "Cetak lembaran kerja", guide: "Cetak panduan guru", rubric: "Cetak rubrik", assess: "Panduan pentaksiran PBD–ESD", evidence: "Bukti", deliverable: "Hasil murid", print: "Cetak rancangan", edit: "Sunting, simpan dan muat turun", other: "Tukar pendekatan",
      next: "Teruskan ke Pentaksiran Murid", science: "Merancang ujian adil, mengukur suhu dan menerangkan pemindahan haba daripada data sendiri.", bm: "Kandungan pelajaran dalam Bahasa Melayu.",
    },
    final: { editNote: "Suntingan dibuat pada rancangan asal. Aktiviti yang ditambah kekal.", manual: "Cadangan untuk dimasukkan oleh guru", copyManual: "Salin cadangan", added: "Yang disesuaikan", enrichment: "Sesi tambahan", before: "Sebelum lawatan", during: "Semasa lawatan", after: "Selepas lawatan", instead: "Jika tidak dapat dibuat", extraTime: "Lawatan menambah kira-kira 90 minit di tapak, tidak termasuk perjalanan. Tiada minggu ditambah." },
    empty: { title: "Belum ada rancangan yang dibuka", text: "Rancangan kekal dalam tab ini sahaja, melainkan cikgu menyimpannya pada peranti.", lesson: "Buka contoh Lesson Plan", project: "Buka contoh PBL", plan: "Rancang PdP baharu", saved: "Pelajaran yang disimpan" },
  },
  en: {
    resume: "Continue your plan", start: "Start teaching",
    approach: {
      title: "Choose your approach",
      lesson: ["Lesson Plan", "Focused lesson", "One topic. 120 minutes."],
      project: ["PBL", "Guided ESD project", "One real problem. Four weeks."],
      choose: "Choose", onlyHeat: "The example project covers Heat and temperature.", form: "A new draft with AI. Needs the internet.", failed: "This plan is not available here at the moment.",
    },
    access: {
      have: { have: "Have it", need: "Need to get", instead: "Use a substitute", skip: "Not needed" }, basics: "Basic items for these activities", all: "We have everything", some: "Something is missing", special: "Recommended specialist equipment",
      borrow: "Use this", borrowed: "To be borrowed", useOwn: "Use the school's own", toOwn: "Our school has this", toBorrow: "Change to borrowing",
      how: "How to Borrow Equipment", steps: ["Choose the equipment above.", "Copy the request and send it to the KitShare hub.", "Collect the kit, use it for up to three weeks, then return it."], demo: "Demonstration service. Example KitShare Hub, kitshare@example.com (invented).", pick: "Choose at least one instrument to see the request.",
      copy: "Copy the request", next: "Continue to LocalConnect", skip: "Skip to the complete plan", none: "These activities need no specialist equipment.", status: "Availability",
    },
    connect: {
      suggested: "Recommended expertise",
      modes: { expertToSchool: ["Invite an Expert to School", "An expert questions students' designs and data."], schoolToExpert: ["Educational Visit", "Students see real sustainable technology."], remote: ["Virtual Collaboration", "Questions and answers online, with no travel."] },
      choose: "Choose", chosen: "Chosen", activity: "Student activity", real: "A real organisation. Not contacted yet.", invented: "Invented example", how: "How to make contact", generic: "Look for a local expert in this field through your district office, a university or an agency nearby.", planFirst: "Plan a lesson first",
      next: "See the Complete Learning Plan", skip: "Skip expert support",
    },
    complete: {
      lesson: "Complete Lesson Plan", project: "Complete Project Plan", objectives: "Learning objectives", curriculum: "Curriculum", sample: "Sample record, not official DSKP", activities: "Teaching activities", weeks: "Weekly activities", teacher: "Teacher", students: "Students", equipment: "Equipment and materials", prepare: "Prepare before class", safety: "Safety",
      experts: "Expert support", noExpert: "No expert chosen. The teacher and classmates give feedback.", change: "Change", materials: "Teaching materials", slides: "Open the slides", worksheet: "Print the worksheet", guide: "Print the teacher's guide", rubric: "Print the rubric", assess: "PBD–ESD assessment guidance", evidence: "Evidence", deliverable: "Student work", print: "Print the plan", edit: "Edit, save and download", other: "Change the approach",
      next: "Continue to Student Assessment", science: "Plan a fair test, measure temperature and explain heat transfer from their own data.", bm: "The lesson content is in Bahasa Melayu.",
    },
    final: { editNote: "Edits are made to the original plan. The added activities stay.", manual: "Suggestions for the teacher to add", copyManual: "Copy the suggestions", added: "What was adapted", enrichment: "Extra session", before: "Before the visit", during: "During the visit", after: "After the visit", instead: "If it cannot happen", extraTime: "The visit adds about 90 minutes on site, not counting travel. No week is added." },
    empty: { title: "No plan is open", text: "A plan stays in this tab only, unless you save it on this device.", lesson: "Open the Lesson Plan example", project: "Open the PBL example", plan: "Plan a new lesson", saved: "Saved lessons" },
  },
};
