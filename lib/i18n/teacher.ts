import type { SceneId, StandIn } from "../scenes";
import type { ActionId } from "../teacher";
import type { Lang } from "./index";

type Shot = { caption: string; alt: string };
/** Teacher Workspace: the homepage, the menu and the photographs (V3.1). */
type Words = {
  nav: string;
  actions: Record<ActionId, { word: string; name: string; text: string }>;
  headline: string;
  intro: string;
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
  plan: { label: string; steps: [string, string, string]; optional: string };
  more: string;
  focus: string;
  focusNone: string;
  focusTop: string;
  focusNote: string;
  scenes: Record<SceneId, Shot>;
  standIns: Record<StandIn, Shot>;
};

export const TEACHER_TEXT: Record<Lang, Words> = {
  ms: {
    nav: "Ruang Kerja Guru",
    actions: {
      create: { word: "CIPTA", name: "Rancang Projek atau Pelajaran", text: "Satu projek berpandu, atau satu pelajaran untuk kelas anda." },
      access: { word: "AKSES", name: "Terokai Kit STEM", text: "Guna alat sekolah dahulu. Pinjam hanya yang tiada." },
      connect: { word: "HUBUNG", name: "Cari Pakar dan Peluang", text: "Siapa boleh memberi maklum balas, dan cara bertanya." },
      measure: { word: "UKUR", name: "Taksir Pembelajaran", text: "Rekod bukti dan lihat apa yang perlu diajar seterusnya." },
    },
    headline: "Daripada kurikulum kepada pembelajaran lestari",
    intro: "Bimbing murid daripada satu topik Sains kepada penyelesaian untuk masalah sebenar di sekolah.",
    ready: "Projek utama: Cool School, Zero Energy",
    readyText: "Cadangan empat minggu. Pelajaran 120 minit untuk Minggu 2 sudah ada: draf AI terdahulu yang perlu disemak guru.",
    openProject: "Buka projek",
    open: "Buka pelajaran Minggu 2",
    unavailable: "Pelajaran ini tidak tersedia di sini sekarang.",
    saved: "Semua pelajaran luar talian",
    prepared: "Boleh digunakan tanpa internet",
    showcase: "Tayangan 3 minit",
    showcaseText: "Daripada satu topik kepada empat minggu pembelajaran bermakna",
    government: "Ruang Kerja Kerajaan",
    back: "Kembali ke Ruang Kerja Guru",
    illustration: "Ilustrasi janaan AI. Bukan peristiwa sebenar.",
    plan: { label: "Langkah merancang", steps: ["Kelas anda", "Pelajaran", "Bahan mengajar"], optional: "pilihan" },
    more: "Lagi pilihan dan butiran",
    focus: "Fokus pengajaran seterusnya",
    focusNone: "Lengkapkan bukti dahulu.",
    focusTop: "Semua domain berada pada skor tertinggi.",
    focusNote: "Domain dengan skor terendah. Guru yang memutuskan.",
    scenes: {
      hero: { caption: "Murid menyiasat haba bersama guru", alt: "Seorang guru Sains dan murid menguji model bangunan di sekolah (ilustrasi janaan AI)" },
      "create-1": { caption: "Guru merancang empat minggu", alt: "Seorang guru merancang projek empat minggu di mejanya (ilustrasi janaan AI)" },
      "create-2": { caption: "Murid mencari masalah sebenar", alt: "Murid membandingkan suhu di bilik darjah dan menulis soalan (ilustrasi janaan AI)" },
      "create-3": { caption: "Murid membina model bangunan", alt: "Murid membina model bilik darjah daripada kadbod (ilustrasi janaan AI)" },
      "create-4": { caption: "Murid menguji haba", alt: "Murid mengukur suhu di dalam dua model bangunan (ilustrasi janaan AI)" },
      "access-1": { caption: "Alat khusus disediakan dan diperiksa", alt: "Kamera terma dan pencatat data di dalam bekas pelindung (ilustrasi janaan AI)" },
      "access-2": { caption: "Kit dihantar ke sekolah", alt: "Seorang petugas menyerahkan bekas alat di sekolah (ilustrasi janaan AI)" },
      "access-3": { caption: "Murid menggunakan alat itu", alt: "Murid menggunakan kamera terma pada model bangunan (ilustrasi janaan AI)" },
      "connect-1": { caption: "Guru menghubungi seorang pakar", alt: "Seorang guru menelefon di bilik guru (ilustrasi janaan AI)" },
      "connect-2": { caption: "Pakar tiba di sekolah", alt: "Seorang jurutera disambut oleh guru di sekolah (ilustrasi janaan AI)" },
      "connect-3": { caption: "Pakar menyoal reka bentuk murid", alt: "Seorang jurutera dan murid meneliti model bangunan (ilustrasi janaan AI)" },
      "measure-1": { caption: "Murid membentangkan cadangan", alt: "Murid membentangkan graf dan dua versi model kepada guru dan wakil sekolah (ilustrasi janaan AI)" },
      "measure-2": { caption: "Setiap murid membuat refleksi", alt: "Seorang murid dan guru meneliti folio projek bersama (ilustrasi janaan AI)" },
      "measure-3": { caption: "Murid menambah baik penyelesaian", alt: "Murid menambah teduhan pada model bangunan (ilustrasi janaan AI)" },
      "fairness-1": { caption: "Bilik darjah yang bersambung", alt: "Kelas Sains di sekolah bandar dengan skrin (ilustrasi janaan AI)" },
      "fairness-2": { caption: "Setiap sekolah berbeza", alt: "Sebuah sekolah menengah Malaysia di kawasan berbukit (ilustrasi janaan AI)" },
      "fairness-3": { caption: "Pembelajaran diteruskan", alt: "Guru dan murid meneruskan pelajaran dengan komputer riba dan lembaran kerja (ilustrasi janaan AI)" },
      "instrument-camera": { caption: "Kamera terma", alt: "Kamera pengimejan terma tanpa jenama (ilustrasi janaan AI)" },
      "instrument-loggers": { caption: "Pencatat data", alt: "Pencatat data suhu berbilang saluran tanpa jenama (ilustrasi janaan AI)" },
      "instrument-sensors": { caption: "Sensor suhu dan kelembapan", alt: "Sensor suhu dan kelembapan digital tanpa jenama (ilustrasi janaan AI)" },
      "instrument-anemometer": { caption: "Anemometer", alt: "Anemometer pegang tangan tanpa jenama (ilustrasi janaan AI)" },
      "instrument-lightMeter": { caption: "Meter cahaya", alt: "Meter keamatan cahaya tanpa jenama (ilustrasi janaan AI)" },
    },
    standIns: {
      hero: { caption: "Murid menyiasat haba bersama guru", alt: "Murid sekolah menengah membuat aktiviti sains berkumpulan di halaman sekolah bersama guru (ilustrasi janaan AI)" },
      "create-4": { caption: "Murid mengukur suhu", alt: "Tangan murid memegang termometer di tepi tingkap bilik darjah sambil mencatat bacaan (ilustrasi janaan AI)" },
      "access-1": { caption: "Kit sains yang dikongsi", alt: "Kit sains hijau dengan termometer, jam randik, kertas graf dan kad keselamatan (ilustrasi janaan AI)" },
      "measure-1": { caption: "Murid membincangkan bukti", alt: "Sekumpulan murid membincangkan carta pilihan penyejukan (ilustrasi janaan AI)" },
    },
  },
  en: {
    nav: "Teacher Workspace",
    actions: {
      create: { word: "CREATE", name: "Plan a Project or Lesson", text: "One guided project, or one lesson that fits your class." },
      access: { word: "ACCESS", name: "Explore STEM Kits", text: "Use school equipment first. Borrow only what is missing." },
      connect: { word: "CONNECT", name: "Find Experts and Opportunities", text: "Who can give students feedback, and how to ask." },
      measure: { word: "MEASURE", name: "Assess Student Learning", text: "Record evidence and see what to teach next." },
    },
    headline: "From curriculum to sustainable learning",
    intro: "Guide students from one Science topic to a solution for a real problem at school.",
    ready: "Flagship project: Cool School, Zero Energy",
    readyText: "A proposed four weeks. The 120-minute lesson for Week 2 is ready to open: an earlier AI draft that a teacher must review.",
    openProject: "Open the project",
    open: "Open the Week 2 lesson",
    unavailable: "This lesson is not available here at the moment.",
    saved: "All offline lessons",
    prepared: "Works without the internet",
    showcase: "3-minute showcase",
    showcaseText: "From one curriculum topic to four weeks of meaningful learning",
    government: "Government Workspace",
    back: "Back to the Teacher Workspace",
    illustration: "AI-generated illustration. Not a real event.",
    plan: { label: "Planning steps", steps: ["Your class", "Your lesson", "Teaching materials"], optional: "optional" },
    more: "More options and details",
    focus: "Next focus for teaching",
    focusNone: "Complete the evidence first.",
    focusTop: "Every domain has the highest score.",
    focusNote: "The domains with the lowest score. The teacher decides.",
    scenes: {
      hero: { caption: "Students investigate heat with their teacher", alt: "A Science teacher and students test model buildings at school (AI-generated illustration)" },
      "create-1": { caption: "The teacher plans four weeks", alt: "A teacher plans a four-week project at her desk (AI-generated illustration)" },
      "create-2": { caption: "Students find a real problem", alt: "Students compare classroom temperatures and write questions (AI-generated illustration)" },
      "create-3": { caption: "Students build model buildings", alt: "Students build a model classroom from cardboard (AI-generated illustration)" },
      "create-4": { caption: "Students test for heat", alt: "Students measure the temperature inside two model buildings (AI-generated illustration)" },
      "access-1": { caption: "Specialist instruments are prepared and checked", alt: "A thermal camera and data logger in a protective case (AI-generated illustration)" },
      "access-2": { caption: "The kit is delivered to school", alt: "A member of staff hands over an equipment case at a school (AI-generated illustration)" },
      "access-3": { caption: "Students use the instruments", alt: "Students point a thermal camera at a model building (AI-generated illustration)" },
      "connect-1": { caption: "The teacher contacts an expert", alt: "A teacher makes a telephone call in the staff room (AI-generated illustration)" },
      "connect-2": { caption: "The expert arrives at school", alt: "A teacher welcomes an engineer to a school (AI-generated illustration)" },
      "connect-3": { caption: "The expert questions the students' designs", alt: "An engineer and students examine a model building (AI-generated illustration)" },
      "measure-1": { caption: "Students present their recommendation", alt: "Students present a graph and two versions of a model to their teacher and a school leader (AI-generated illustration)" },
      "measure-2": { caption: "Each student reflects", alt: "A student and a teacher look through a project folder together (AI-generated illustration)" },
      "measure-3": { caption: "Students refine their solution", alt: "Students add shade to a model building (AI-generated illustration)" },
      "fairness-1": { caption: "A connected classroom", alt: "A Science class with a screen in a town school (AI-generated illustration)" },
      "fairness-2": { caption: "Every school is different", alt: "A Malaysian secondary school among hills (AI-generated illustration)" },
      "fairness-3": { caption: "Learning continues", alt: "A teacher and students continue a lesson with a laptop and worksheets (AI-generated illustration)" },
      "instrument-camera": { caption: "Thermal camera", alt: "An unbranded thermal imaging camera (AI-generated illustration)" },
      "instrument-loggers": { caption: "Data logger", alt: "An unbranded multichannel temperature data logger (AI-generated illustration)" },
      "instrument-sensors": { caption: "Temperature and humidity sensor", alt: "An unbranded digital temperature and humidity sensor (AI-generated illustration)" },
      "instrument-anemometer": { caption: "Anemometer", alt: "An unbranded handheld anemometer (AI-generated illustration)" },
      "instrument-lightMeter": { caption: "Light meter", alt: "An unbranded light intensity meter (AI-generated illustration)" },
    },
    standIns: {
      hero: { caption: "Students investigate heat with their teacher", alt: "Secondary school students doing a group science activity in the school courtyard with their teacher (AI-generated illustration)" },
      "create-4": { caption: "Students measure temperature", alt: "Students' hands holding a thermometer by a classroom window while recording readings (AI-generated illustration)" },
      "access-1": { caption: "A shared science kit", alt: "A green science kit with thermometers, stopwatches, graph paper and a safety card (AI-generated illustration)" },
      "measure-1": { caption: "Students discuss their evidence", alt: "A group of students discussing a chart of cooling options (AI-generated illustration)" },
    },
  },
};
