import type { SceneId } from "../scenes";
import type { ActionId } from "../teacher";
import type { Lang } from "./index";

type Shot = { caption: string; alt: string };
/** Teacher Workspace: the homepage, the menu and the photographs (V3.1). */
type Words = {
  nav: string;
  /** The four pillar words are the brand, so they are the same in both languages. `tab` is the short name in the menu. */
  actions: Record<ActionId, { word: string; tab: string; name: string; text: string; service: string }>;
  /** The two ways into CREATE. */
  starts: { curriculum: { name: string; text: string }; programme: { name: string; text: string } };
  stages: { label: string; names: [string, string, string, string] };
  access: { direct: string; own: string; exampleNote: string; missing: string; none: string; instead: string; share: string; shareNote: string; optional: string; anyway: string; next: string; planFirst: string; details: string; experts: string };
  teach: { start: string; startNote: string; running: string; minutes: string; again: string; finish: string; prepare: string };
  readiness: string;
  hello: string;
  ask: string;
  notReal: string;
  examples: string;
  openProject: string;
  openEco: string;
  open: string;
  unavailable: string;
  saved: string;
  prepared: string;
  showcase: string;
  showcaseText: string;
  government: string;
  back: string;
  illustration: string;
  illustrationExpert: string;
  devices: string;
  more: string;
  focus: string;
  focusNone: string;
  focusTop: string;
  focusNote: string;
  scenes: Record<SceneId, Shot>;
};

export const TEACHER_TEXT: Record<Lang, Words> = {
  ms: {
    nav: "Ruang Kerja Guru",
    actions: {
      create: { word: "CREATE", tab: "Rancang", name: "Rancang PdP", text: "Hubungkan topik kurikulum dengan pembelajaran kelestarian yang bermakna.", service: "Project & Lesson Builder" },
      access: { word: "ACCESS", tab: "Peralatan", name: "Dapatkan Peralatan STEM", text: "Gunakan peralatan sedia ada, bahan pembelajaran dan sumber STEM yang dikongsi.", service: "KitShare · KitDirect" },
      connect: { word: "CONNECT", tab: "Pakar", name: "Dapatkan Khidmat Pakar", text: "Terokai bimbingan profesional, lawatan pendidikan, bengkel dan pembelajaran bersama.", service: "LocalConnect" },
      measure: { word: "MEASURE", tab: "Taksir", name: "Taksir Kompetensi Murid", text: "Taksir kompetensi kelestarian murid melalui bukti pembelajaran.", service: "GSCA Toolkit" },
    },
    starts: { curriculum: { name: "Mulakan dengan kurikulum", text: "Pilih topik yang akan diajar" }, programme: { name: "Integrasikan Program Kelestarian", text: "Guna program yang sudah ada di sekolah" } },
    stages: { label: "Perjalanan PdP", names: ["Rancang", "Sediakan", "Laksanakan", "Taksir"] },
    access: { direct: "Dapatkan peralatan asas.", own: "Buang tanda pada apa yang sekolah tiada", exampleNote: "Senarai contoh: Cool School. Rancang PdP untuk melihat senarai pelajaran cikgu.", missing: "{n} perkara belum ada", none: "Semua sudah ada", instead: "Boleh ganti dengan", share: "Pinjam peralatan khusus.", shareNote: "Belum beroperasi. Tiada apa-apa ditempah atau dihantar.", optional: "Pilihan. Pelajaran boleh dibuat tanpa kit ini.", anyway: "Boleh diteruskan walaupun belum lengkap.", next: "Buka Bahan PdP", planFirst: "Rancang PdP", details: "Butiran kit, cara meminjam dan panduan alat", experts: "Perlukan pakar atau lawatan?" },
    teach: { start: "Mula Mengajar", startNote: "Slaid pertama dibuka.", running: "Pelajaran sedang berjalan", minutes: "{n} minit", again: "Buka slaid semula", finish: "Selesai Mengajar: Taksir Murid", prepare: "Semak peralatan" },
    readiness: "Semak kesediaan kelas dahulu (pilihan)",
    hello: "Hai, Cikgu!",
    ask: "Apa yang cikgu ingin lakukan hari ini?",
    examples: "Contoh sedia guna",
    notReal: "Prototaip: permohonan peralatan, tempahan dan penglibatan pakar belum beroperasi.",
    openEco: "Cool School: edisi Eco-Schools Energy",
    openProject: "Projek empat minggu",
    open: "Cool School",
    unavailable: "Pelajaran ini tidak tersedia di sini sekarang.",
    saved: "Semua pelajaran luar talian",
    prepared: "Boleh digunakan tanpa internet",
    showcase: "Tayangan 3 minit",
    showcaseText: "Daripada dasar kepada pembelajaran bermakna.",
    government: "Ruang Kerja Kerajaan",
    back: "Kembali ke Ruang Kerja Guru",
    illustration: "Ilustrasi janaan AI. Bukan peristiwa sebenar.",
    illustrationExpert: "Ilustrasi janaan AI. Bukan peristiwa atau organisasi sebenar.",
    devices: "Boleh dibuka dengan telefon, tablet atau komputer.",
    more: "Lagi pilihan dan butiran",
    focus: "Fokus pengajaran seterusnya",
    focusNone: "Lengkapkan bukti dahulu.",
    focusTop: "Semua domain berada pada skor tertinggi.",
    focusNote: "Domain dengan skor terendah. Guru yang memutuskan.",
    scenes: {
      hero: { caption: "Murid menyiasat haba bersama guru", alt: "Seorang guru Sains dan murid menguji model bangunan di sekolah (ilustrasi janaan AI)" },
      "create-1": { caption: "Guru merancang dengan telefon", alt: "Seorang guru menggunakan telefon pintar di meja, dengan komputer riba, pelan bercetak dan dua model bangunan (ilustrasi janaan AI)" },
      "create-1-laptop": { caption: "Atau dengan komputer riba", alt: "Guru yang sama bekerja dengan komputer riba di meja yang sama (ilustrasi janaan AI)" },
      "create-2": { caption: "Guru melancarkan projek", alt: "Seorang guru berdiri di sebelah slaid projek sementara murid mengangkat tangan (ilustrasi janaan AI)" },
      "create-3": { caption: "Murid membina model bangunan", alt: "Empat murid melukis dan membina model bilik darjah daripada kadbod (ilustrasi janaan AI)" },
      "create-4": { caption: "Murid membandingkan dua model", alt: "Murid memerhati dua model dengan warna bumbung berbeza dan sensor suhu di dalamnya (ilustrasi janaan AI)" },
      "access-1": { caption: "Lima alat khusus dalam satu bekas", alt: "Kamera terma, pencatat data, sensor kelembapan, anemometer dan meter cahaya dalam bekas pelindung (ilustrasi janaan AI)" },
      "access-2": { caption: "Bekas alat tiba di sekolah", alt: "Seorang petugas menyerahkan bekas alat kepada guru di koridor sekolah (ilustrasi janaan AI)" },
      "access-3": { caption: "Murid menggunakan alat itu", alt: "Murid menggunakan kamera terma dan pencatat data dengan dua model bangunan (ilustrasi janaan AI)" },
      "connect-1": { caption: "Guru menghubungi seorang pakar", alt: "Seorang guru bercakap melalui telefon dan mencatat di mejanya (ilustrasi janaan AI)" },
      "connect-2": { caption: "Pakar datang ke sekolah", alt: "Seorang guru mengalu-alukan seorang jurutera di koridor sekolah (ilustrasi janaan AI)" },
      "connect-3": { caption: "Pakar memberi maklum balas", alt: "Seorang jurutera menunjuk pada model bangunan sementara murid dan guru mendengar (ilustrasi janaan AI)" },
      "connect-4": { caption: "Pilihan: lawatan ke bangunan cekap tenaga", alt: "Murid dan guru mendengar seorang pakar di luar bangunan dengan panel solar (ilustrasi janaan AI)" },
      "connect-5": { caption: "Pilihan: murid melawat sebuah bangunan", alt: "Murid mencatat semasa seorang pakar menerangkan bangunan dengan teduhan dan tumbuhan (ilustrasi janaan AI)" },
      "measure-1": { caption: "Murid membentangkan cadangan", alt: "Murid menerangkan graf lakaran dan dua model kepada guru dan dua wakil sekolah (ilustrasi janaan AI)" },
      "measure-2": { caption: "Setiap murid menerangkan pemikirannya", alt: "Seorang murid menunjuk pada buku notanya sambil guru mendengar (ilustrasi janaan AI)" },
      "measure-3": { caption: "Murid menambah baik reka bentuk", alt: "Murid menambah teduhan pada model bangunan dan membandingkan bahan (ilustrasi janaan AI)" },
      "fairness-1": { caption: "Bilik darjah yang bersambung. Skrin ini bukan GreenSTEM.", alt: "Seorang guru menggunakan komputer riba dengan skrin AI rekaan (ilustrasi janaan AI)" },
      "fairness-2": { caption: "Sekolah lain, siasatan yang sama", alt: "Seorang guru dan murid di sekolah lain menguji dua model kadbod (ilustrasi janaan AI)" },
      "fairness-3": { caption: "Pembelajaran diteruskan tanpa sambungan", alt: "Guru dan murid bekerja dengan lakaran kertas dan model, komputer riba tertutup (ilustrasi janaan AI)" },
      "instrument-camera": { caption: "Kamera terma", alt: "Kamera pengimejan terma tanpa jenama (ilustrasi janaan AI)" },
      "instrument-loggers": { caption: "Pencatat data", alt: "Pencatat data suhu berbilang saluran tanpa jenama (ilustrasi janaan AI)" },
      "instrument-sensors": { caption: "Sensor suhu dan kelembapan", alt: "Sensor suhu dan kelembapan digital tanpa jenama (ilustrasi janaan AI)" },
      "instrument-anemometer": { caption: "Anemometer", alt: "Anemometer pegang tangan tanpa jenama (ilustrasi janaan AI)" },
      "instrument-lightMeter": { caption: "Meter cahaya", alt: "Meter keamatan cahaya tanpa jenama (ilustrasi janaan AI)" },
    },
  },
  en: {
    nav: "Teacher Workspace",
    actions: {
      create: { word: "CREATE", tab: "Plan", name: "Plan Learning", text: "Connect curriculum topics with meaningful sustainability learning.", service: "Project & Lesson Builder" },
      access: { word: "ACCESS", tab: "Equipment", name: "Access STEM Equipment", text: "Use existing equipment, learning materials and shared STEM resources.", service: "KitShare · KitDirect" },
      connect: { word: "CONNECT", tab: "Experts", name: "Access Expertise", text: "Explore professional guidance, educational visits, workshops and learning together.", service: "LocalConnect" },
      measure: { word: "MEASURE", tab: "Assess", name: "Assess Student Competencies", text: "Assess students' sustainability competencies through learning evidence.", service: "GSCA Toolkit" },
    },
    starts: { curriculum: { name: "Start with the curriculum", text: "Choose the topic you will teach" }, programme: { name: "Integrate Sustainability Initiatives", text: "Use a programme your school already runs" } },
    stages: { label: "Lesson journey", names: ["Plan", "Prepare", "Teach", "Assess"] },
    access: { direct: "Get essential equipment.", own: "Untick what your school does not have", exampleNote: "Example list: Cool School. Plan a lesson to see the list for your own.", missing: "{n} items missing", none: "You have everything", instead: "Use instead", share: "Borrow specialist equipment.", shareNote: "Not operating yet. Nothing is booked or sent.", optional: "Optional. The lesson works without this kit.", anyway: "You can go on even if the list is not complete.", next: "Open the teaching materials", planFirst: "Plan a lesson", details: "Kit details, how to borrow and equipment guides", experts: "Need an expert or a visit?" },
    teach: { start: "Start Teaching", startNote: "Opens the first slide.", running: "The lesson is under way", minutes: "{n} minutes", again: "Open the slides again", finish: "Finish Teaching: Assess Students", prepare: "Check the equipment" },
    readiness: "Check your class's readiness first (optional)",
    hello: "Hello, Teacher!",
    ask: "What would you like to do today?",
    examples: "Ready-made examples",
    notReal: "Prototype: equipment requests, bookings and expert engagements are not operating yet.",
    openEco: "Cool School: Eco-Schools Energy edition",
    openProject: "Four-week project",
    open: "Cool School",
    unavailable: "This lesson is not available here at the moment.",
    saved: "All offline lessons",
    prepared: "Works without the internet",
    showcase: "3-minute showcase",
    showcaseText: "From policy to meaningful learning.",
    government: "Government Workspace",
    back: "Back to the Teacher Workspace",
    illustration: "AI-generated illustration. Not a real event.",
    illustrationExpert: "AI-generated illustration. Not a real event or organisation.",
    devices: "Opens on a phone, tablet or computer.",
    more: "More options and details",
    focus: "Next focus for teaching",
    focusNone: "Complete the evidence first.",
    focusTop: "Every domain has the highest score.",
    focusNote: "The domains with the lowest score. The teacher decides.",
    scenes: {
      hero: { caption: "Students investigate heat with their teacher", alt: "A Science teacher and students test model buildings at school (AI-generated illustration)" },
      "create-1": { caption: "The teacher plans on a phone", alt: "A teacher uses a smartphone at her desk, with a laptop, a printed plan and two model buildings (AI-generated illustration)" },
      "create-1-laptop": { caption: "Or on a laptop", alt: "The same teacher works on a laptop at the same desk (AI-generated illustration)" },
      "create-2": { caption: "The teacher launches the project", alt: "A teacher stands beside a project slide while students raise their hands (AI-generated illustration)" },
      "create-3": { caption: "Students build model buildings", alt: "Four students draw and build model classrooms from card (AI-generated illustration)" },
      "create-4": { caption: "Students compare two models", alt: "Students watch two models with different roof colours and a temperature sensor in each (AI-generated illustration)" },
      "access-1": { caption: "Five specialist instruments in one case", alt: "A thermal camera, data logger, humidity sensor, anemometer and light meter in a protective case (AI-generated illustration)" },
      "access-2": { caption: "The case arrives at school", alt: "A member of staff hands an equipment case to a teacher in a school corridor (AI-generated illustration)" },
      "access-3": { caption: "Students use the instruments", alt: "Students use a thermal camera and a data logger with two model buildings (AI-generated illustration)" },
      "connect-1": { caption: "The teacher contacts an expert", alt: "A teacher talks on the telephone and takes notes at her desk (AI-generated illustration)" },
      "connect-2": { caption: "The expert comes to school", alt: "A teacher welcomes an engineer in a school corridor (AI-generated illustration)" },
      "connect-3": { caption: "The expert gives feedback", alt: "An engineer points at a model building while students and their teacher listen (AI-generated illustration)" },
      "connect-4": { caption: "An option: a visit to an energy-efficient building", alt: "Students and their teacher listen to an expert outside a building with solar panels (AI-generated illustration)" },
      "connect-5": { caption: "An option: students visit a building", alt: "Students take notes while an expert explains a building with shading and plants (AI-generated illustration)" },
      "measure-1": { caption: "Students present their recommendation", alt: "Students explain a sketched graph and two models to their teacher and two school leaders (AI-generated illustration)" },
      "measure-2": { caption: "Each student explains their thinking", alt: "A student points to his notebook while the teacher listens (AI-generated illustration)" },
      "measure-3": { caption: "Students improve their design", alt: "Students add shade to a model building and compare materials (AI-generated illustration)" },
      "fairness-1": { caption: "A connected classroom. The screen shown is not GreenSTEM.", alt: "A teacher uses a laptop that shows an invented AI screen (AI-generated illustration)" },
      "fairness-2": { caption: "Another school, the same investigation", alt: "A teacher and students at another school test two cardboard models (AI-generated illustration)" },
      "fairness-3": { caption: "Learning continues without a connection", alt: "A teacher and students work with paper sketches and models; the laptop is closed (AI-generated illustration)" },
      "instrument-camera": { caption: "Thermal camera", alt: "An unbranded thermal imaging camera (AI-generated illustration)" },
      "instrument-loggers": { caption: "Data logger", alt: "An unbranded multichannel temperature data logger (AI-generated illustration)" },
      "instrument-sensors": { caption: "Temperature and humidity sensor", alt: "An unbranded digital temperature and humidity sensor (AI-generated illustration)" },
      "instrument-anemometer": { caption: "Anemometer", alt: "An unbranded handheld anemometer (AI-generated illustration)" },
      "instrument-lightMeter": { caption: "Light meter", alt: "An unbranded light intensity meter (AI-generated illustration)" },
    },
  },
};
