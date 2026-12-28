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
  create: { topic: string; topicText: string; className: string; classText: string; minutes: string; minutesText: string; projectTime: string; internet: string; internetText: string; proposal: string; prepare: string; ready: string; materials: { slides: string; worksheet: string; guide: string; challenge: string; plan: string; rubric: string }; origin: string };
  live: { button: string; needs: string; standalone: string; waiting: string; done: string; mock: string; failed: string; seconds: string };
  access: { question: string; head: [string, string, string]; school: string; count: string; air: string; without: string; request: string; states: [string, string, string, string]; simulated: string };
  measure: { invented: string; evidence: string; result: string; none: string; noneText: string; change: string; detail: string; excel: string; matched: string; report: string; unvalidated: string };
  fairness: { question: string; online: string; onlineText: string; turnOff: string; checking: string; offline: string; offlineText: string; standalone: string; standaloneText: string; works: string; worksList: string[]; needs: string; needsList: string[]; same: string; slide: string; aiOff: string; message: string };
  close: string;
};

export const SHOWCASE_TEXT: Record<Lang, Words> = {
  ms: {
    title: "Daripada dasar kepada pembelajaran bermakna.",
    subtitle: "Seorang guru. Satu kelas. Satu cabaran kelestarian.",
    start: "Mulakan tayangan 3 minit", next: "Seterusnya", previous: "Sebelumnya", restart: "Mula semula", exit: "Keluar", end: "Tamat", step: "{n} / {all}", time: "Masa",
    unavailable: "Tayangan tidak dapat dibuka: pelajaran contoh tidak tersedia di sini.",
    unsaved: "Tayangan ini menggantikan pelajaran yang belum disimpan.", confirm: "Mulakan juga", cancel: "Batal",
    play: "Main semula", skip: "Langkau",
    parts: {
      create: { headline: "Bimbing projek, minggu demi minggu", benefit: "Panduan ringkas apabila guru memerlukannya." },
      access: { headline: "Alat khusus tanpa perlu memilikinya", benefit: "Guna yang ada dahulu. Pinjam hanya yang tiada." },
      connect: { headline: "Komuniti menjadi sebahagian bilik darjah", benefit: "Maklum balas pakar untuk reka bentuk murid." },
      measure: { headline: "Ukur perkara yang penting", benefit: "Bukti setiap murid, atas kertas. Tiada bukti, tiada jumlah." },
    },
    now: { open: "Pengenalan", roadmap: "Satu masalah, empat minggu", lesson: "Bahan Minggu 2 sudah ada", assets: "Semak alat sekolah dahulu", request: "Daripada permintaan ke bilik darjah", matches: "Siapa boleh membantu", together: "Cara bertanya", evidence: "Taksir di kelas, atas kertas", profile: "Daripada bukti kepada ringkasan kelas", connection: "Bagaimana jika internet gagal?", offline: "Pelajaran masih di sini", close: "Penutup" },
    create: { topic: "Topik", topicText: "Haba dan suhu", className: "Kelas", classText: "Tingkatan {form}, {n} murid", minutes: "Masa", minutesText: "{n} minit", projectTime: "4 minggu", internet: "Internet sekolah", internetText: "Lemah", proposal: "Cadangan: 6 jam mengajar dalam 4 minggu. Bahan lengkap hanya untuk Minggu 2.", prepare: "Buka Minggu 2", ready: "Sedia digunakan", materials: { plan: "Rancangan pelajaran", slides: "{n} slaid mengajar", worksheet: "Lembaran kerja murid", guide: "Panduan eksperimen", challenge: "Cabaran reka bentuk", rubric: "Rubrik taksiran" }, origin: "Disediakan lebih awal oleh model AI, bukan langsung. Belum disemak pakar. Guru yang memutuskan." },
    live: { button: "Sesuaikan satu bahagian dengan AI", needs: "AI langsung memerlukan internet.", standalone: "AI langsung tiada dalam salinan luar talian ini.", waiting: "AI sedang menulis", done: "Draf AI langsung, baru dijana. Guru perlu menyemaknya.", mock: "Teks contoh, bukan AI. Tiada perkhidmatan AI dihubungkan di sini.", failed: "AI tidak menjawab kali ini. Pelajaran yang disediakan masih ada di sini.", seconds: "saat" },
    access: { question: "Murid mahu tahu: di manakah haba masuk ke dalam bangunan?", head: ["Alat", "Apa yang ditunjukkan", "Dari mana"], school: "Ada di sekolah", air: "Berapakah suhu udara dalam setiap model?", count: "{have} daripada {need} ada di sekolah", without: "Pelajaran ini boleh dibuat tanpa kit ini.", request: "Cuba permintaan simulasi", states: ["Diminta", "Disediakan", "Dihantar", "Di kelas"], simulated: "Simulasi. Tiada apa-apa ditempah, dibeli atau dihantar." },
    measure: { invented: "Rekod rekaan, bukan murid sebenar", evidence: "Guru melihat bukti dan menandanya", result: "Keputusan", none: "Belum ada jumlah", noneText: "{domain}: ada skor, tetapi tiada bukti ditanda.", change: "{pre}% kepada {post}%", detail: "{a} daripada 20 sebelum, {b} daripada 20 selepas", excel: "Ringkasan kelas dalam Excel", matched: "{n} daripada {all} murid lengkap.", report: "Hanya angka kelas masuk ke laporan perintis yang dicadangkan, tanpa nama.", unvalidated: "GSCA ialah cadangan dan belum disahkan." },
    fairness: {
      question: "Apa yang berlaku apabila internet sekolah lemah atau terputus?",
      online: "Bersambung", onlineText: "Pengalaman mengajar yang disokong AI.", turnOff: "Matikan Wi-Fi sekarang. Status akan berubah sendiri.", checking: "Menyemak sambungan…",
      offline: "Berguna walaupun terputus", offlineText: "Sambungan terputus. Bahan pembelajaran utama masih tersedia.",
      standalone: "Semua yang anda lihat tadi berjalan tanpa internet", standaloneText: "Salinan ini tidak pernah menggunakan sambungan.",
      works: "Masih berfungsi", worksList: ["Pelan empat minggu, pelajaran dan slaid", "Lembaran kerja murid", "Cadangan untuk kelas", "Maklumat alat", "Butiran organisasi yang disimpan", "Borang dan Excel pentaksiran", "PowerPoint dan cetakan"],
      needs: "Perlu sambungan", needsList: ["Penjanaan AI langsung", "Laman web dan video luar", "Maklumat terkini", "E-mel dan panggilan dalam talian", "Tempahan alat sebenar"],
      same: "Projek, kelas, kit dan skor yang sama masih di sini.", slide: "Slaid {n} daripada {all} dalam pelajaran yang sama", aiOff: "AI langsung, laman web luar, maklumat terkini dan komunikasi dalam talian masih perlu sambungan.",
      message: "Peluang seorang murid untuk belajar tidak sepatutnya bergantung pada kekuatan internet sekolahnya.",
    },
    close: "Setiap anak berhak mendapat peluang untuk belajar, berfikir dan bertindak demi masa depan yang lestari.",
  },
  en: {
    title: "From policy to meaningful learning.",
    subtitle: "One teacher. One class. One sustainability challenge.",
    start: "Start the 3-minute showcase", next: "Next", previous: "Back", restart: "Restart", exit: "Exit", end: "End", step: "{n} / {all}", time: "Time",
    unavailable: "The showcase cannot open: the example lesson is not available here.",
    unsaved: "The showcase replaces a lesson that is not saved.", confirm: "Start anyway", cancel: "Cancel",
    play: "Play again", skip: "Skip",
    parts: {
      create: { headline: "Guide a project, week by week", benefit: "Short guidance when the teacher needs it." },
      access: { headline: "Specialist technology without unnecessary ownership", benefit: "Use what is there first. Borrow only what is missing." },
      connect: { headline: "The community becomes an extension of the classroom", benefit: "Expert feedback on students' designs." },
      measure: { headline: "Measure what matters", benefit: "Evidence from each student, on paper. No evidence, no total." },
    },
    now: { open: "Introduction", roadmap: "One problem, four weeks", lesson: "Week 2 materials are ready", assets: "School equipment first", request: "From request to classroom", matches: "Who can help", together: "How to ask", evidence: "Assess in class, on paper", profile: "From evidence to a class summary", connection: "What if the internet fails?", offline: "The lesson is still here", close: "Closing" },
    create: { topic: "Topic", topicText: "Heat and temperature", className: "Class", classText: "Form {form}, {n} students", minutes: "Time", minutesText: "{n} minutes", projectTime: "4 weeks", internet: "School internet", internetText: "Weak", proposal: "A proposal: 6 teaching hours over 4 weeks. Only Week 2 has complete materials.", prepare: "Open Week 2", ready: "Ready to teach", materials: { plan: "Lesson plan", slides: "{n} teaching slides", worksheet: "Student worksheet", guide: "Experiment guide", challenge: "Design challenge", rubric: "Assessment rubric" }, origin: "Prepared earlier by an AI model, not live. Not yet reviewed by an expert. The teacher decides." },
    live: { button: "Adapt one part with AI", needs: "Live AI needs the internet.", standalone: "Live AI is not in this offline copy.", waiting: "AI is writing", done: "Live AI draft, generated just now. A teacher must review it.", mock: "Sample text, not AI. No AI service is connected here.", failed: "The AI did not answer this time. The prepared lesson is still here.", seconds: "seconds" },
    access: { question: "Students want to know: where does heat enter the building?", head: ["Instrument", "What it shows", "Where from"], school: "At school", air: "How warm is the air in each model?", count: "{have} of {need} at school", without: "The lesson works without this kit.", request: "Try a simulated request", states: ["Requested", "Prepared", "Delivered", "In class"], simulated: "Simulated. Nothing was reserved, bought or delivered." },
    measure: { invented: "Invented record, not a real student", evidence: "The teacher saw the evidence and ticks it", result: "Result", none: "No total yet", noneText: "{domain}: scored, but no evidence is ticked.", change: "{pre}% to {post}%", detail: "{a} of 20 before, {b} of 20 after", excel: "The class summary in Excel", matched: "{n} of {all} students are complete.", report: "Only class figures go into the proposed pilot report, without names.", unvalidated: "GSCA is proposed and has not been validated." },
    fairness: {
      question: "What happens when a school's internet is weak or lost?",
      online: "Connected", onlineText: "An AI-enabled teaching experience.", turnOff: "Turn off Wi-Fi now. The status will change by itself.", checking: "Checking the connection…",
      offline: "Useful even when disconnected", offlineText: "The connection is lost. Essential learning resources are still here.",
      standalone: "Everything you have just seen ran without the internet", standaloneText: "This copy has never used a connection.",
      works: "Still works", worksList: ["Four-week plan, lesson and slides", "Student worksheet", "Class recommendations", "Equipment information", "Saved organisation details", "Assessment forms and Excel", "PowerPoint and print"],
      needs: "Needs a connection", needsList: ["Live AI generation", "External websites and videos", "Updated information", "Email and online calls", "Real equipment bookings"],
      same: "The same project, class, kit and scores are still here.", slide: "Slide {n} of {all} in the same lesson", aiOff: "Live AI, external websites, updated information and online messages still need a connection.",
      message: "A child's opportunity to learn should not depend on the strength of their school's internet connection.",
    },
    close: "Every child deserves the opportunity to learn, think and act for a sustainable future.",
  },
};
