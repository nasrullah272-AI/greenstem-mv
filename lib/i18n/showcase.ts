import type { Part, StepId } from "../showcase";
import type { Lang } from "./index";

type Panel = Exclude<Part, "open" | "close" | "fairness">;
/** Words of the Product Showcase. The audience reads them from the back of a room, so there are few. */
type Words = {
  title: string;
  subtitle: string;
  start: string;
  next: string;
  previous: string;
  restart: string;
  exit: string;
  end: string;
  step: string;
  time: string;
  unavailable: string;
  unsaved: string;
  confirm: string;
  cancel: string;
  play: string;
  skip: string;
  parts: Record<Panel, { headline: string; benefit: string }>;
  now: Record<StepId, string>;
  create: { topic: string; topicText: string; className: string; classText: string; minutes: string; minutesText: string; internet: string; internetText: string; recommended: string; prepare: string; ready: string; materials: { slides: string; worksheet: string; guide: string; challenge: string; plan: string; rubric: string }; origin: string };
  live: { button: string; needs: string; standalone: string; waiting: string; done: string; mock: string; failed: string; seconds: string };
  access: { question: string; head: [string, string, string]; school: string; count: string; air: string; without: string; request: string; states: [string, string, string, string]; simulated: string };
  measure: { invented: string; ask: string; evidence: string; missing: string; result: string; none: string; noneText: string; change: string; detail: string; unvalidated: string };
  fairness: { question: string; online: string; onlineText: string; turnOff: string; checking: string; offline: string; offlineText: string; standalone: string; standaloneText: string; works: string; worksList: string[]; needs: string; needsList: string[]; same: string; slide: string; aiOff: string };
  close: string;
};

export const SHOWCASE_TEXT: Record<Lang, Words> = {
  ms: {
    title: "Satu hari seorang guru",
    subtitle: "Daripada kurikulum kepada pembelajaran lestari",
    start: "Mulakan tayangan 3 minit", next: "Seterusnya", previous: "Sebelumnya", restart: "Mula semula", exit: "Keluar", end: "Tamat", step: "{n} / {all}", time: "Masa",
    unavailable: "Tayangan tidak dapat dibuka: pelajaran contoh tidak tersedia di sini.",
    unsaved: "Tayangan ini menggantikan pelajaran yang belum disimpan.", confirm: "Mulakan juga", cancel: "Batal",
    play: "Main semula", skip: "Langkau",
    parts: {
      create: { headline: "Daripada kurikulum ke bilik darjah", benefit: "Satu pelajaran yang sesuai dengan kelas dan alatannya." },
      access: { headline: "Alat khusus tanpa perlu memilikinya", benefit: "Guna yang ada dahulu. Pinjam hanya yang tiada." },
      connect: { headline: "Komuniti menjadi sebahagian bilik darjah", benefit: "Siapa boleh membantu, dan cara bertanya." },
      measure: { headline: "Ukur perkara yang penting", benefit: "Tiada bukti, tiada skor." },
    },
    now: { open: "Pengenalan", class: "Kelas menentukan rancangan", lesson: "Bahan sedia digunakan", assets: "Semak alat sekolah dahulu", request: "Daripada permintaan ke bilik darjah", matches: "Siapa boleh membantu", together: "Cara bertanya", evidence: "Satu skor tanpa bukti", profile: "Bukti mengubah gambaran", connection: "Bagaimana jika internet gagal?", offline: "Pelajaran masih di sini", close: "Penutup" },
    create: { topic: "Topik", topicText: "Haba dan suhu", className: "Kelas", classText: "Tingkatan {form}, {n} murid", minutes: "Masa", minutesText: "{n} minit", internet: "Internet sekolah", internetText: "Lemah", recommended: "Cadangan untuk kelas ini", prepare: "Sediakan pelajaran ini", ready: "Sedia digunakan", materials: { plan: "Rancangan pelajaran", slides: "{n} slaid mengajar", worksheet: "Lembaran kerja murid", guide: "Panduan eksperimen", challenge: "Cabaran reka bentuk", rubric: "Rubrik taksiran" }, origin: "Disediakan lebih awal oleh model AI, bukan langsung. Belum disemak pakar. Guru yang memutuskan." },
    live: { button: "Sesuaikan satu bahagian dengan AI", needs: "AI langsung memerlukan internet.", standalone: "AI langsung tiada dalam salinan luar talian ini.", waiting: "AI sedang menulis", done: "Draf AI langsung, baru dijana. Guru perlu menyemaknya.", mock: "Teks contoh, bukan AI. Tiada perkhidmatan AI dihubungkan di sini.", failed: "AI tidak menjawab kali ini. Pelajaran yang disediakan masih ada di sini.", seconds: "saat" },
    access: { question: "Murid mahu tahu: di manakah haba masuk ke dalam bangunan?", head: ["Alat", "Apa yang ditunjukkan", "Dari mana"], school: "Ada di sekolah", air: "Berapakah suhu udara dalam setiap model?", count: "{have} daripada {need} ada di sekolah", without: "Pelajaran ini boleh dibuat tanpa kit ini.", request: "Cuba permintaan simulasi", states: ["Diminta", "Disediakan", "Dihantar", "Di kelas"], simulated: "Simulasi. Tiada apa-apa ditempah, dibeli atau dihantar." },
    measure: { invented: "Rekod rekaan, bukan murid sebenar", ask: "{domain}: skor {score} daripada 4. Apa yang anda lihat?", evidence: "Murid menilai reka bentuk", missing: "perlu bukti", result: "Keputusan", none: "Belum ada jumlah", noneText: "Satu skor tiada bukti", change: "{pre}% kepada {post}%", detail: "{a} daripada 20 sebelum, {b} daripada 20 selepas", unvalidated: "GSCA ialah cadangan dan belum disahkan." },
    fairness: {
      question: "Apa yang berlaku apabila internet sekolah lemah atau terputus?",
      online: "Bersambung", onlineText: "Pengalaman mengajar yang disokong AI.", turnOff: "Matikan Wi-Fi sekarang. Status akan berubah sendiri.", checking: "Menyemak sambungan…",
      offline: "Berguna walaupun terputus", offlineText: "Sambungan terputus. Bahan pembelajaran utama masih tersedia.",
      standalone: "Semua yang anda lihat tadi berjalan tanpa internet", standaloneText: "Salinan ini tidak pernah menggunakan sambungan.",
      works: "Masih berfungsi", worksList: ["Pelajaran dan slaid", "Lembaran kerja murid", "Cadangan untuk kelas", "Maklumat alat", "Butiran organisasi yang disimpan", "Taksiran murid", "PowerPoint dan cetakan"],
      needs: "Perlu sambungan", needsList: ["Penjanaan AI langsung", "Butiran organisasi terkini", "Menghantar e-mel", "Panggilan dalam talian", "Tempahan alat sebenar"],
      same: "Kelas, kit dan skor yang sama masih disimpan.", slide: "Slaid {n} daripada {all} dalam pelajaran yang sama", aiOff: "Penjanaan AI langsung tidak tersedia tanpa sambungan.",
    },
    close: "Peluang seorang murid untuk belajar tidak sepatutnya bergantung pada kekuatan internet sekolahnya.",
  },
  en: {
    title: "A day in the life of a teacher",
    subtitle: "From curriculum to sustainable learning",
    start: "Start the 3-minute showcase", next: "Next", previous: "Back", restart: "Restart", exit: "Exit", end: "End", step: "{n} / {all}", time: "Time",
    unavailable: "The showcase cannot open: the example lesson is not available here.",
    unsaved: "The showcase replaces a lesson that is not saved.", confirm: "Start anyway", cancel: "Cancel",
    play: "Play again", skip: "Skip",
    parts: {
      create: { headline: "From curriculum to classroom", benefit: "One lesson that fits the class and its equipment." },
      access: { headline: "Specialist technology without unnecessary ownership", benefit: "Use what is there first. Borrow only what is missing." },
      connect: { headline: "The community becomes an extension of the classroom", benefit: "Who can help, and how to ask." },
      measure: { headline: "Measure what matters", benefit: "No evidence, no score." },
    },
    now: { open: "Introduction", class: "The class shapes the plan", lesson: "Materials ready to teach", assets: "School equipment first", request: "From request to classroom", matches: "Who can help", together: "How to ask", evidence: "One score has no evidence", profile: "Evidence changes the picture", connection: "What if the internet fails?", offline: "The lesson is still here", close: "Closing" },
    create: { topic: "Topic", topicText: "Heat and temperature", className: "Class", classText: "Form {form}, {n} students", minutes: "Time", minutesText: "{n} minutes", internet: "School internet", internetText: "Weak", recommended: "Recommended for this class", prepare: "Prepare this lesson", ready: "Ready to teach", materials: { plan: "Lesson plan", slides: "{n} teaching slides", worksheet: "Student worksheet", guide: "Experiment guide", challenge: "Design challenge", rubric: "Assessment rubric" }, origin: "Prepared earlier by an AI model, not live. Not yet reviewed by an expert. The teacher decides." },
    live: { button: "Adapt one part with AI", needs: "Live AI needs the internet.", standalone: "Live AI is not in this offline copy.", waiting: "AI is writing", done: "Live AI draft, generated just now. A teacher must review it.", mock: "Sample text, not AI. No AI service is connected here.", failed: "The AI did not answer this time. The prepared lesson is still here.", seconds: "seconds" },
    access: { question: "Students want to know: where does heat enter the building?", head: ["Instrument", "What it shows", "Where from"], school: "At school", air: "How warm is the air in each model?", count: "{have} of {need} at school", without: "The lesson works without this kit.", request: "Try a simulated request", states: ["Requested", "Prepared", "Delivered", "In class"], simulated: "Simulated. Nothing was reserved, bought or delivered." },
    measure: { invented: "Invented record, not a real student", ask: "{domain}: scored {score} of 4. What did you see?", evidence: "The student evaluated the design", missing: "needs evidence", result: "Result", none: "No total yet", noneText: "One score has no evidence", change: "{pre}% to {post}%", detail: "{a} of 20 before, {b} of 20 after", unvalidated: "GSCA is proposed and has not been validated." },
    fairness: {
      question: "What happens when a school's internet is weak or lost?",
      online: "Connected", onlineText: "An AI-enabled teaching experience.", turnOff: "Turn off Wi-Fi now. The status will change by itself.", checking: "Checking the connection…",
      offline: "Useful even when disconnected", offlineText: "The connection is lost. Essential learning resources are still here.",
      standalone: "Everything you have just seen ran without the internet", standaloneText: "This copy has never used a connection.",
      works: "Still works", worksList: ["Lesson and slides", "Student worksheet", "Class recommendations", "Equipment information", "Saved organisation details", "Student assessment", "PowerPoint and print"],
      needs: "Needs a connection", needsList: ["Live AI generation", "Updated organisation details", "Sending an email", "Online calls", "Real equipment bookings"],
      same: "The same class, kit and scores are kept.", slide: "Slide {n} of {all} in the same lesson", aiOff: "Live AI generation is not available without a connection.",
    },
    close: "A child's opportunity to learn should not depend on the strength of their school's internet connection.",
  },
};
