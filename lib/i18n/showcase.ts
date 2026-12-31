import type { Part, PROGRAMME_ROWS, StepId } from "../showcase";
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
  begin: { headline: string; benefit: string; question: string; own: string[]; programme: string[]; choose: string };
  programme: { headline: string; benefit: string; already: string; name: string; head: [string, string]; rows: Record<(typeof PROGRAMME_ROWS)[number]["id"], { has: string; use: string; short: string }>; button: string; mark: string; note: string };
  create: { topic: string; topicText: string; className: string; classText: string; minutes: string; minutesText: string; projectTime: string; internet: string; internetText: string; proposal: string; prepare: string; ready: string; materials: { slides: string; worksheet: string; guide: string; challenge: string; plan: string; rubric: string }; origin: string };
  live: { button: string; needs: string; standalone: string; waiting: string; done: string; mock: string; failed: string; seconds: string };
  access: { question: string; head: [string, string, string]; school: string; count: string; air: string; without: string; request: string; states: [string, string, string, string]; simulated: string };
  adapts: { title: string; kit: string; expert: string };
  measure: { school: string; schoolNote: string; classroom: string; excerpt: string; see: string; message: string; before: string; after: string; of: string; points: string; programme: string; criterion: string; illustrative: string };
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
      measure: { headline: "Ukur perkara yang penting", benefit: "Satu aktiviti pembelajaran. Satu proses pentaksiran." },
    },
    now: { open: "Pengenalan", start: "Dua cara untuk mula", programme: "Guna program sekolah", roadmap: "Satu masalah, empat minggu", lesson: "Bahan Minggu 2 sudah ada", assets: "Semak alat sekolah dahulu", request: "Daripada permintaan ke bilik darjah", matches: "Siapa boleh membantu", together: "Cara bertanya", evidence: "PBD biasa, dua jenis bukti", profile: "Daripada bukti kepada dapatan program", connection: "Bagaimana jika internet gagal?", offline: "Pelajaran masih di sini", close: "Penutup" },
    begin: { headline: "Guru pilih cara untuk mula", benefit: "Dua pilihan. Kedua-duanya menjadi PdP Sains.", question: "Bagaimana cikgu mahu mula?", own: ["Pilih tingkatan dan topik", "Bina PdP sendiri"], programme: ["Pilih program yang sudah ada", "Masukkan ke dalam PdP"], choose: "Pilih" },
    programme: {
      headline: "Guna program yang sudah ada", benefit: "Bukan aktiviti baharu. Program sekolah masuk ke dalam PdP Sains.",
      already: "Sekolah ini sudah menjalankan", name: "Eco-Schools: kecekapan tenaga", head: ["Yang sudah ada", "Digunakan dalam PdP"],
      rows: {
        patrol: { has: "Rondaan tenaga", use: "Mulakan soalan murid.", short: "rondaan tenaga" },
        audit: { has: "Laporan audit tenaga", use: "Pilih bilik untuk dikaji.", short: "laporan audit" },
        tools: { has: "Termometer dan bilik sekolah", use: "Ukur dan bandingkan.", short: "termometer sekolah" },
        committee: { has: "Jawatankuasa program", use: "Dengar cadangan murid.", short: "jawatankuasa program" },
      },
      button: "Integrasikan ke dalam PdP", mark: "Program sekolah", note: "Sekolah contoh. Eco-Schools bukan rakan kongsi GreenSTEM. Program lain juga boleh digunakan.",
    },
    create: { topic: "Topik", topicText: "Haba dan suhu", className: "Kelas", classText: "Tingkatan {form}, {n} murid", minutes: "Masa", minutesText: "{n} minit", projectTime: "4 minggu", internet: "Internet sekolah", internetText: "Lemah", proposal: "Cadangan: 6 jam mengajar dalam 4 minggu. Bahan lengkap hanya untuk Minggu 2.", prepare: "Buka Minggu 2", ready: "Sedia digunakan", materials: { plan: "Rancangan pelajaran", slides: "{n} slaid mengajar", worksheet: "Lembaran kerja murid", guide: "Panduan eksperimen", challenge: "Cabaran reka bentuk", rubric: "Rubrik taksiran" }, origin: "Disediakan lebih awal oleh model AI, bukan langsung. Belum disemak pakar. Guru yang memutuskan." },
    live: { button: "Sesuaikan satu bahagian dengan AI", needs: "AI langsung memerlukan internet.", standalone: "AI langsung tiada dalam salinan luar talian ini.", waiting: "AI sedang menulis", done: "Draf AI langsung, baru dijana. Guru perlu menyemaknya.", mock: "Teks contoh, bukan AI. Tiada perkhidmatan AI dihubungkan di sini.", failed: "AI tidak menjawab kali ini. Pelajaran yang disediakan masih ada di sini.", seconds: "saat" },
    access: { question: "Murid mahu tahu: di manakah haba masuk ke dalam bangunan?", head: ["Alat", "Apa yang ditunjukkan", "Dari mana"], school: "Ada di sekolah", air: "Berapakah suhu udara dalam setiap model?", count: "{have} daripada {need} ada di sekolah", without: "Pelajaran ini boleh dibuat tanpa kit ini.", request: "Cuba permintaan simulasi", states: ["Diminta", "Disediakan", "Dihantar", "Di kelas"], simulated: "Simulasi. Tiada apa-apa ditempah, dibeli atau dihantar." },
    adapts: { title: "Rancangan disesuaikan:", kit: "kamera masuk ke Minggu 2.", expert: "rundingan pakar masuk ke Minggu 3." },
    measure: { school: "Murid mencadangkan. Sekolah menjawab dengan sebab:", schoolNote: "Dirancang untuk perintis, belum berlaku.", classroom: "Guru membaca satu jawapan sekali. Bukti Sains dan bukti kelestarian ada dalam jawapan yang sama.", excerpt: "petikan panduan bercetak", see: "Lihat jawapan murid", message: "Bukti pembelajaran sedia ada. Dapatan kelestarian yang bermakna.", before: "Sebelum", after: "Selepas", of: "{n} daripada {all}", points: "mata peratusan", programme: "Untuk Ruang KPM: angka kumpulan sahaja, tanpa nama", criterion: "Pemikiran sistem. Murid yang sama, kriteria yang sama, disemak oleh penilai program.", illustrative: "Ilustrasi sahaja. Belum ada dapatan sebenar, dan kaedah belum disahkan." },
    fairness: {
      question: "Apa yang berlaku apabila internet sekolah lemah atau terputus?",
      online: "Bersambung", onlineText: "Pengalaman mengajar yang disokong AI.", turnOff: "Matikan Wi-Fi sekarang. Status akan berubah sendiri.", checking: "Menyemak sambungan…",
      offline: "Berguna walaupun terputus", offlineText: "Sambungan terputus. Bahan pembelajaran utama masih tersedia.",
      standalone: "Semua yang anda lihat tadi berjalan tanpa internet", standaloneText: "Salinan ini tidak pernah menggunakan sambungan.",
      works: "Masih berfungsi", worksList: ["Pelan empat minggu, pelajaran dan slaid", "Lembaran kerja murid", "Cadangan untuk kelas", "Maklumat alat", "Butiran organisasi yang disimpan", "Panduan dan instrumen PBD", "PowerPoint dan cetakan"],
      needs: "Perlu sambungan", needsList: ["Penjanaan AI langsung", "Laman web dan video luar", "Maklumat terkini", "E-mel dan panggilan dalam talian", "Tempahan alat sebenar"],
      same: "Projek, kelas dan kit yang sama masih di sini.", slide: "Slaid {n} daripada {all} dalam pelajaran yang sama", aiOff: "AI langsung, laman web luar, maklumat terkini dan komunikasi dalam talian masih perlu sambungan.",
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
      measure: { headline: "Measure what matters", benefit: "One learning activity. One assessment process." },
    },
    now: { open: "Introduction", start: "Two ways to start", programme: "Use the school's programme", roadmap: "One problem, four weeks", lesson: "Week 2 materials are ready", assets: "School equipment first", request: "From request to classroom", matches: "Who can help", together: "How to ask", evidence: "Ordinary PBD, two kinds of evidence", profile: "From evidence to programme insight", connection: "What if the internet fails?", offline: "The lesson is still here", close: "Closing" },
    begin: { headline: "The teacher chooses how to start", benefit: "Two choices. Both become a Science lesson.", question: "How would you like to start?", own: ["Choose the form and topic", "Build your own lesson"], programme: ["Choose a programme you already have", "Bring it into the lesson"], choose: "Choose" },
    programme: {
      headline: "Use the programme you already have", benefit: "No new activity. The school's programme joins the Science lesson.",
      already: "This school already runs", name: "Eco-Schools: energy efficiency", head: ["Already there", "Used in the lesson"],
      rows: {
        patrol: { has: "Energy patrol", use: "Starts the students' questions.", short: "energy patrol" },
        audit: { has: "Energy audit report", use: "Choose the room to study.", short: "audit report" },
        tools: { has: "Thermometers and school rooms", use: "Measure and compare.", short: "school thermometers" },
        committee: { has: "Programme committee", use: "Hears the students' recommendation.", short: "programme committee" },
      },
      button: "Integrate into the lesson", mark: "School programme", note: "An example school. Eco-Schools is not a GreenSTEM partner. Other programmes can be used too.",
    },
    create: { topic: "Topic", topicText: "Heat and temperature", className: "Class", classText: "Form {form}, {n} students", minutes: "Time", minutesText: "{n} minutes", projectTime: "4 weeks", internet: "School internet", internetText: "Weak", proposal: "A proposal: 6 teaching hours over 4 weeks. Only Week 2 has complete materials.", prepare: "Open Week 2", ready: "Ready to teach", materials: { plan: "Lesson plan", slides: "{n} teaching slides", worksheet: "Student worksheet", guide: "Experiment guide", challenge: "Design challenge", rubric: "Assessment rubric" }, origin: "Prepared earlier by an AI model, not live. Not yet reviewed by an expert. The teacher decides." },
    live: { button: "Adapt one part with AI", needs: "Live AI needs the internet.", standalone: "Live AI is not in this offline copy.", waiting: "AI is writing", done: "Live AI draft, generated just now. A teacher must review it.", mock: "Sample text, not AI. No AI service is connected here.", failed: "The AI did not answer this time. The prepared lesson is still here.", seconds: "seconds" },
    access: { question: "Students want to know: where does heat enter the building?", head: ["Instrument", "What it shows", "Where from"], school: "At school", air: "How warm is the air in each model?", count: "{have} of {need} at school", without: "The lesson works without this kit.", request: "Try a simulated request", states: ["Requested", "Prepared", "Delivered", "In class"], simulated: "Simulated. Nothing was reserved, bought or delivered." },
    adapts: { title: "The plan adapts:", kit: "the camera joins Week 2.", expert: "the expert joins Week 3." },
    measure: { school: "Students recommend. The school answers, with a reason:", schoolNote: "Planned for the pilot, not yet happened.", classroom: "The teacher reads one answer once. Science evidence and sustainability evidence are in the same answer.", excerpt: "from the printed guide", see: "See the student's answers", message: "Existing learning evidence. Meaningful sustainability insights.", before: "Before", after: "After", of: "{n} of {all}", points: "percentage points", programme: "For the KPM Workspace: group figures only, no names", criterion: "Systems thinking. The same students, the same criterion, reviewed by a programme evaluator.", illustrative: "An illustration only. There are no real findings yet, and the method has not been validated." },
    fairness: {
      question: "What happens when a school's internet is weak or lost?",
      online: "Connected", onlineText: "An AI-enabled teaching experience.", turnOff: "Turn off Wi-Fi now. The status will change by itself.", checking: "Checking the connection…",
      offline: "Useful even when disconnected", offlineText: "The connection is lost. Essential learning resources are still here.",
      standalone: "Everything you have just seen ran without the internet", standaloneText: "This copy has never used a connection.",
      works: "Still works", worksList: ["Four-week plan, lesson and slides", "Student worksheet", "Class recommendations", "Equipment information", "Saved organisation details", "PBD guide and instruments", "PowerPoint and print"],
      needs: "Needs a connection", needsList: ["Live AI generation", "External websites and videos", "Updated information", "Email and online calls", "Real equipment bookings"],
      same: "The same project, class and kit are still here.", slide: "Slide {n} of {all} in the same lesson", aiOff: "Live AI, external websites, updated information and online messages still need a connection.",
      message: "A child's opportunity to learn should not depend on the strength of their school's internet connection.",
    },
    close: "Every child deserves the opportunity to learn, think and act for a sustainable future.",
  },
};
