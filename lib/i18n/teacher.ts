import type { SceneId } from "../scenes";
import type { ActionId } from "../teacher";
import type { Lang } from "./index";

type Shot = { caption: string; alt: string };
/** Teacher Workspace: the homepage, the menu and the photographs (V3.1). */
type Words = {
  nav: string;
  /** `tab` is the short name in the menu. The four pillar words stay on the homepage. */
  actions: Record<ActionId, { word: string; tab: string; name: string; text: string }>;
  programme: { name: string; text: string; which: string; next: string };
  home: string;
  hello: string;
  ask: string;
  together: string;
  startWith: string;
  support: string;
  notReal: string;
  ready: string;
  readyText: string;
  openProject: string;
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
  plan: { label: string; steps: [string, string, string]; optional: string };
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
      create: { word: "CIPTA", tab: "Rancang", name: "Rancang PdP", text: "Hubungkan topik kurikulum dengan pembelajaran kelestarian yang bermakna." },
      access: { word: "AKSES", tab: "Peralatan", name: "Dapatkan Peralatan STEM", text: "Gunakan peralatan sedia ada, bahan pembelajaran dan sumber STEM yang dikongsi." },
      connect: { word: "HUBUNG", tab: "Pakar", name: "Dapatkan Khidmat Pakar", text: "Terokai bimbingan profesional, lawatan pendidikan, bengkel dan pembelajaran bersama." },
      measure: { word: "UKUR", tab: "Taksir", name: "Taksir Kompetensi Murid", text: "Taksir kompetensi kelestarian murid melalui bukti pembelajaran." },
    },
    programme: { name: "Integrasikan Program Kelestarian", text: "Hubungkan program kelestarian sedia ada di sekolah dengan PdP.", which: "Apakah tema program itu?", next: "Borang pelajaran dibuka dengan tema ini. Cikgu kemudian memilih topik kurikulum." },
    home: "Utama",
    hello: "Hai, Cikgu!",
    ask: "Apa yang cikgu ingin lakukan hari ini?",
    together: "Bersama membina generasi yang celik kelestarian.",
    startWith: "Mulakan di sini",
    support: "Sokongan untuk cikgu",
    notReal: "Prototaip: permohonan peralatan, tempahan dan penglibatan pakar belum beroperasi.",
    ready: "Contoh sedia guna: Cool School, Zero Energy",
    readyText: "Pelajaran Sains 120 minit tentang haba. Draf AI terdahulu, perlu disemak guru.",
    openProject: "Lihat projek empat minggu",
    open: "Buka pelajaran",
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
    plan: { label: "Langkah merancang", steps: ["Kelas anda", "Pelajaran", "Bahan mengajar"], optional: "pilihan" },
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
      create: { word: "CREATE", tab: "Plan", name: "Plan Learning", text: "Connect curriculum topics with meaningful sustainability learning." },
      access: { word: "ACCESS", tab: "Equipment", name: "Access STEM Equipment", text: "Use existing equipment, learning materials and shared STEM resources." },
      connect: { word: "CONNECT", tab: "Experts", name: "Access Expertise", text: "Explore professional guidance, educational visits, workshops and learning together." },
      measure: { word: "MEASURE", tab: "Assess", name: "Assess Student Competencies", text: "Assess students' sustainability competencies through learning evidence." },
    },
    programme: { name: "Integrate Sustainability Initiatives", text: "Connect existing school sustainability programmes with classroom learning.", which: "What is the theme of the programme?", next: "The lesson form opens with this theme. You then choose the curriculum topic." },
    home: "Home",
    hello: "Hello, Teacher!",
    ask: "What would you like to do today?",
    together: "Together, let's nurture a sustainability-literate generation.",
    startWith: "Start here",
    support: "Support for you",
    notReal: "Prototype: equipment requests, bookings and expert engagements are not operating yet.",
    ready: "Ready to use: Cool School, Zero Energy",
    readyText: "A 120-minute Science lesson on heat. An earlier AI draft that a teacher must review.",
    openProject: "See the four-week project",
    open: "Open the lesson",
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
    plan: { label: "Planning steps", steps: ["Your class", "Your lesson", "Teaching materials"], optional: "optional" },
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
