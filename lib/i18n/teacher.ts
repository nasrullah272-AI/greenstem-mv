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
      create: { word: "CIPTA", name: "Rancang Pelajaran", text: "Pelajaran Sains yang sesuai dengan kelas, masa dan alatan anda." },
      access: { word: "AKSES", name: "Terokai Kit STEM", text: "Guna alat sekolah dahulu. Pinjam hanya yang tiada." },
      connect: { word: "HUBUNG", name: "Cari Pakar dan Peluang", text: "Siapa boleh membantu, dan cara bertanya." },
      measure: { word: "UKUR", name: "Taksir Pembelajaran", text: "Rekod bukti dan lihat apa yang perlu diajar seterusnya." },
    },
    headline: "Daripada kurikulum kepada pembelajaran lestari",
    intro: "Rancang pelajaran Sains, dapatkan alat dan pakar, dan lihat apa yang murid pelajari.",
    ready: "Sedia dibuka: Cool School, Zero Energy",
    readyText: "Slaid, lembaran kerja, panduan eksperimen dan rubrik. Draf AI terdahulu yang perlu disemak guru.",
    open: "Buka pelajaran",
    unavailable: "Pelajaran ini tidak tersedia di sini sekarang.",
    saved: "Semua pelajaran luar talian",
    prepared: "Boleh digunakan tanpa internet",
    showcase: "Tayangan 3 minit",
    showcaseText: "Satu hari seorang guru",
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
      "create-1": { caption: "Guru merancang pelajaran", alt: "Seorang guru merancang pelajaran Sains dengan komputer riba (ilustrasi janaan AI)" },
      "create-2": { caption: "Bahan mengajar sedia digunakan", alt: "Seorang guru menyemak slaid dan lembaran kerja bercetak (ilustrasi janaan AI)" },
      "create-3": { caption: "Murid membina model bangunan", alt: "Murid membina model bilik darjah daripada kadbod (ilustrasi janaan AI)" },
      "create-4": { caption: "Murid menguji haba", alt: "Murid mengukur suhu di dalam dua model bangunan (ilustrasi janaan AI)" },
      "access-1": { caption: "Alat khusus disediakan dan diperiksa", alt: "Kamera terma dan pencatat data di dalam bekas pelindung (ilustrasi janaan AI)" },
      "access-2": { caption: "Kit dihantar ke sekolah", alt: "Seorang petugas menyerahkan bekas alat di sekolah (ilustrasi janaan AI)" },
      "access-3": { caption: "Murid menggunakan alat itu", alt: "Murid menggunakan kamera terma pada model bangunan (ilustrasi janaan AI)" },
      "connect-1": { caption: "Guru menghubungi seorang pakar", alt: "Seorang guru menelefon di bilik guru (ilustrasi janaan AI)" },
      "connect-2": { caption: "Pakar tiba di sekolah", alt: "Seorang jurutera disambut oleh guru di sekolah (ilustrasi janaan AI)" },
      "connect-3": { caption: "Pakar menyoal reka bentuk murid", alt: "Seorang jurutera dan murid meneliti model bangunan (ilustrasi janaan AI)" },
      "measure-1": { caption: "Murid membentangkan dapatan", alt: "Murid membentangkan graf dan model (ilustrasi janaan AI)" },
      "measure-2": { caption: "Guru menyemak bukti", alt: "Seorang guru menyemak kerja murid (ilustrasi janaan AI)" },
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
      create: { word: "CREATE", name: "Plan a Lesson", text: "A Science lesson that fits your class, time and equipment." },
      access: { word: "ACCESS", name: "Explore STEM Kits", text: "Use school equipment first. Borrow only what is missing." },
      connect: { word: "CONNECT", name: "Find Experts and Opportunities", text: "Who can help, and how to ask." },
      measure: { word: "MEASURE", name: "Assess Student Learning", text: "Record evidence and see what to teach next." },
    },
    headline: "From curriculum to sustainable learning",
    intro: "Plan a Science lesson, find equipment and experts, and see what students learned.",
    ready: "Ready to open: Cool School, Zero Energy",
    readyText: "Slides, worksheet, experiment guide and rubric. An earlier AI draft that a teacher must review.",
    open: "Open the lesson",
    unavailable: "This lesson is not available here at the moment.",
    saved: "All offline lessons",
    prepared: "Works without the internet",
    showcase: "3-minute showcase",
    showcaseText: "A day in the life of a teacher",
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
      "create-1": { caption: "The teacher plans the lesson", alt: "A teacher plans a Science lesson on a laptop (AI-generated illustration)" },
      "create-2": { caption: "Teaching materials are ready", alt: "A teacher checks slides and printed worksheets (AI-generated illustration)" },
      "create-3": { caption: "Students build model buildings", alt: "Students build a model classroom from cardboard (AI-generated illustration)" },
      "create-4": { caption: "Students test for heat", alt: "Students measure the temperature inside two model buildings (AI-generated illustration)" },
      "access-1": { caption: "Specialist instruments are prepared and checked", alt: "A thermal camera and data logger in a protective case (AI-generated illustration)" },
      "access-2": { caption: "The kit is delivered to school", alt: "A member of staff hands over an equipment case at a school (AI-generated illustration)" },
      "access-3": { caption: "Students use the instruments", alt: "Students point a thermal camera at a model building (AI-generated illustration)" },
      "connect-1": { caption: "The teacher contacts an expert", alt: "A teacher makes a telephone call in the staff room (AI-generated illustration)" },
      "connect-2": { caption: "The expert arrives at school", alt: "A teacher welcomes an engineer to a school (AI-generated illustration)" },
      "connect-3": { caption: "The expert questions the students' designs", alt: "An engineer and students examine a model building (AI-generated illustration)" },
      "measure-1": { caption: "Students present their findings", alt: "Students present a graph and a model (AI-generated illustration)" },
      "measure-2": { caption: "The teacher reviews the evidence", alt: "A teacher reviews students' work (AI-generated illustration)" },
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
