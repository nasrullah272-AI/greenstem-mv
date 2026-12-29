import type { OpenId, WeekId } from "../project";
import type { Lang } from "./index";

/** Guided ESD project (SPEC 18.20). Short enough to read just before a lesson. */
export type WeekText = {
  name: string;
  line: string;
  guide: [string, string, string];
  students: [string, string, string];
  choice: string;
  ready: string[];
  /** Not written yet. Never shown as something a teacher can open. */
  proposed: string[];
  equipment: string;
  connect: string;
  evidence: string;
};
type Words = {
  builder: string;
  modes: { lesson: [string, string]; project: [string, string] };
  approach: string;
  title: string;
  questionTitle: string;
  question: string;
  facts: { label: string; value: string }[];
  weeksTitle: string;
  week: string;
  minutes: string;
  isReady: string;
  isPart: string;
  guide: string;
  students: string;
  choice: string;
  ready: string;
  materials: string;
  proposed: string;
  equipment: string;
  connect: string;
  evidence: string;
  open: Record<OpenId, string>;
  kit: Record<"before" | "here" | "back", string>;
  kitNote: string;
  example: string;
  unavailable: string;
  moreWeek: string;
  aboutTitle: string;
  about: string[];
  weeks: Record<WeekId, WeekText>;
};

export const PROJECT_TEXT: Record<Lang, Words> = {
  ms: {
    builder: "Pembina Projek & Pelajaran",
    modes: {
      lesson: ["Pelajaran ESD-STEM Berfokus", "Satu topik, satu atau dua sesi"],
      project: ["Projek ESD Berpandu", "Satu masalah sebenar, empat minggu"],
    },
    approach: "Pendidikan Pembangunan Lestari (ESD) berpandu melalui Pembelajaran Berasaskan Projek",
    title: "Cool School, Zero Energy",
    questionTitle: "Soalan projek",
    question: "Bagaimanakah kita boleh mengurangkan haba yang masuk ke dalam kelas tanpa menambah penggunaan elektrik?",
    facts: [
      { label: "Tempoh cadangan", value: "4 minggu" },
      { label: "Masa mengajar cadangan", value: "6 jam" },
      { label: "Topik Sains", value: "Haba dan suhu, Tingkatan 2" },
      { label: "Kekerapan cadangan", value: "1 atau 2 projek setahun" },
    ],
    weeksTitle: "Pilih minggu anda",
    week: "Minggu {n}",
    minutes: "{n} minit",
    isReady: "Bahan mengajar tersedia",
    isPart: "Panduan sahaja",
    guide: "Untuk guru",
    students: "Murid akan",
    choice: "Pilihan murid",
    ready: "Boleh dibuka sekarang",
    materials: "Bahan minggu ini",
    proposed: "Dicadangkan, belum ditulis",
    equipment: "Alatan",
    connect: "Pakar dan komuniti",
    evidence: "Bukti setiap murid",
    open: { lesson: "Buka pelajaran Cool School", kit: "Lihat alatan", connect: "Cari pakar", measure: "Lihat taksiran" },
    kit: { before: "Sebelum kit tiba", here: "Kit di sekolah", back: "Kit dipulangkan" },
    kitNote: "Kit khusus adalah pilihan. Jika dipinjam, tempohnya tiga minggu.",
    example: "Skrin alatan, pakar dan taksiran dibuka dengan kelas contoh rekaan jika anda belum memasukkan kelas anda.",
    unavailable: "Pelajaran ini tidak tersedia di sini sekarang.",
    moreWeek: "Lagi tentang minggu ini",
    aboutTitle: "Tentang cadangan ini",
    about: [
      "Projek ini ialah cadangan. Masa dan kesesuaian kurikulum perlu disahkan oleh guru dan pegawai kurikulum.",
      "Satu projek dicadangkan semasa perintis, kemudian satu atau dua setahun. Ini bukan keperluan KPM.",
      "Tidak semua topik Sains memerlukan projek. Gunakan Pelajaran ESD-STEM Berfokus apabila ia lebih sesuai.",
      "Hanya projek ini disediakan. AI tidak menjana projek empat minggu.",
    ],
    weeks: {
      discover: {
        name: "Teroka",
        line: "Cari masalah sebenar di sekolah",
        guide: ["Lawat dua bilik pada waktu yang sama. Biar murid mengesan perbezaannya dahulu.", "Kumpulkan semua soalan. Bantu murid memilih soalan yang boleh diuji.", "Simpan penjelasan pertama setiap murid sebagai titik mula."],
        students: ["Mengukur dan membandingkan suhu udara di dua bilik.", "Menulis soalan dan mengasingkan yang boleh diuji.", "Menulis penjelasan awal secara individu."],
        choice: "Bilik yang dikaji dan soalan yang disiasat.",
        ready: ["Situasi dan soalan utama dalam pelajaran Cool School", "Tugasan sebelum: Perpustakaan yang panas (Instrumen PBD)"],
        proposed: ["Lembaran pemerhatian bilik", "Aktiviti mengasingkan soalan"],
        equipment: "Termometer sekolah. Kit khusus tidak diperlukan.",
        connect: "Belum diperlukan. Tanya sekarang jika anda mahukan pakar pada Minggu 3.",
        evidence: "Titik mula: jawapan setiap murid kepada tugasan sebelum.",
      },
      investigate: {
        name: "Siasat",
        line: "Bina, uji dan ukur dengan adil",
        guide: ["Jalankan siasatan 120 minit dalam satu atau dua sesi. Slaid dan lembaran kerja ada di bawah.", "Pastikan ujian adil: satu perubahan, satu model kawalan.", "Anggap cadangan di akhir siasatan sebagai kesimpulan awal. Ia boleh berubah pada Minggu 3."],
        students: ["Membina model kawalan dan model ujian.", "Mengukur suhu dan melukis graf.", "Menulis kesimpulan awal daripada data sendiri."],
        choice: "Perubahan pasif yang diuji oleh setiap kumpulan.",
        ready: ["Pelajaran 120 minit, slaid, lembaran kerja dan rubrik", "Senarai alatan untuk kelas anda"],
        proposed: [],
        equipment: "Termometer dan kotak. Alat khusus adalah pilihan, jika soalan murid memerlukannya.",
        connect: "Belum diperlukan.",
        evidence: "Penaakulan daripada data murid sendiri.",
      },
      innovate: {
        name: "Inovasi",
        line: "Dapatkan maklum balas dan tambah baik",
        guide: ["Mulakan dengan perkara yang belum dijawab oleh data.", "Minta pakar bertanya soalan, bukan memberi jawapan akhir.", "Ubah satu ciri sahaja, kemudian uji semula dengan model kawalan."],
        students: ["Membentangkan data dan menerima maklum balas.", "Menambah baik reka bentuk dan memberi sebabnya.", "Menguji versi kedua."],
        choice: "Ciri yang diubah. Kumpulan boleh mengekalkan reka bentuk jika bukti menyokongnya.",
        ready: ["Langkah ujian dan penambahbaikan dalam pelajaran Cool School", "Pertanyaan LocalConnect untuk disalin"],
        proposed: ["Rekod maklum balas", "Lembaran data ujian kedua"],
        equipment: "Model dan termometer yang sama.",
        connect: "Satu pautan pakar jika sesuai: di sekolah, melalui lawatan atau dalam talian. Anda yang memilih dan menghubungi.",
        evidence: "Keputusan dan kerjasama, diperhatikan bagi setiap murid.",
      },
      communicate: {
        name: "Kongsi dan Bertindak",
        line: "Cadangkan, taksir dan buat refleksi",
        guide: ["Minta dakwaan, bukti dan had bukti itu.", "Beri setiap murid tugasan sendiri, walaupun selepas kerja kumpulan.", "Terima dapatan “kesan tidak jelas” jika ujian itu jujur."],
        students: ["Membentangkan cadangan kepada pihak sekolah.", "Melengkapkan tugasan akhir secara individu.", "Menulis apa yang mengubah pemikiran mereka."],
        choice: "Cara membentang: poster, ceramah pendek atau demonstrasi.",
        ready: ["Rubrik dalam pelajaran Cool School", "Tugasan selepas: Kantin yang panas (Instrumen PBD)"],
        proposed: ["Panduan pembentangan"],
        equipment: "Kedua-dua versi model dan graf murid.",
        connect: "Jemput pakar mendengar pembentangan, jika sesuai.",
        evidence: "Jawapan setiap murid kepada tugasan selepas, dalam PBD biasa.",
      },
    },
  },
  en: {
    builder: "Project & Lesson Builder",
    modes: {
      lesson: ["Focused ESD-STEM Lesson", "One topic, one or two sessions"],
      project: ["Guided ESD Project", "One real problem, four weeks"],
    },
    approach: "Guided Education for Sustainable Development through Project-Based Learning",
    title: "Cool School, Zero Energy",
    questionTitle: "Driving question",
    question: "How can we reduce the heat that enters our classroom without using more electricity?",
    facts: [
      { label: "Proposed duration", value: "4 weeks" },
      { label: "Proposed teaching time", value: "6 hours" },
      { label: "Science topic", value: "Heat and temperature, Form 2" },
      { label: "Proposed frequency", value: "1 or 2 projects a year" },
    ],
    weeksTitle: "Choose your week",
    week: "Week {n}",
    minutes: "{n} minutes",
    isReady: "Teaching materials available",
    isPart: "Guidance only",
    guide: "For the teacher",
    students: "Students will",
    choice: "Student choice",
    ready: "Open now",
    materials: "This week's materials",
    proposed: "Proposed, not written yet",
    equipment: "Equipment",
    connect: "Experts and community",
    evidence: "Evidence from each student",
    open: { lesson: "Open the Cool School lesson", kit: "See the equipment", connect: "Find an expert", measure: "See the assessment" },
    kit: { before: "Before the kit arrives", here: "Kit at school", back: "Kit returned" },
    kitNote: "A specialist kit is optional. A loan lasts three weeks.",
    example: "The equipment, expert and assessment screens open with an invented example class if you have not entered your own.",
    unavailable: "This lesson is not available here at the moment.",
    moreWeek: "More about this week",
    aboutTitle: "About this proposal",
    about: [
      "This project is a proposal. Teachers and curriculum officers must confirm the time and the curriculum fit.",
      "One project is proposed for the pilot, then one or two a year. This is not a KPM requirement.",
      "Not every Science topic needs a project. Use a Focused ESD-STEM Lesson when that suits the topic better.",
      "Only this project is prepared. The AI does not generate four-week projects.",
    ],
    weeks: {
      discover: {
        name: "Discover",
        line: "Find a real problem at school",
        guide: ["Visit two rooms at the same time of day. Let students notice the difference first.", "Collect every question. Help students choose ones they can test.", "Keep each student's first explanation as the starting point."],
        students: ["Measure and compare the air temperature in two rooms.", "Write questions and sort out those they can test.", "Write a first explanation on their own."],
        choice: "Which rooms to study and which question to investigate.",
        ready: ["The situation and driving question in the Cool School lesson", "Task before: The hot library (PBD Instruments)"],
        proposed: ["Room observation sheet", "Question-sorting activity"],
        equipment: "The school's thermometers. No specialist kit is needed.",
        connect: "Not needed yet. Ask now if you want an expert in Week 3.",
        evidence: "The starting point: each student's answer to the task before.",
      },
      investigate: {
        name: "Investigate",
        line: "Build, test and measure fairly",
        guide: ["Run the 120-minute investigation in one or two sessions. The slides and worksheet are below.", "Keep the test fair: one change, one control model.", "Treat the recommendation at the end of the investigation as a first conclusion. It can change in Week 3."],
        students: ["Build a control model and a test model.", "Measure temperature and draw a graph.", "Write a first conclusion from their own data."],
        choice: "Which passive change each group tests.",
        ready: ["The 120-minute lesson, slides, worksheet and rubric", "The equipment list for your class"],
        proposed: [],
        equipment: "Thermometers and boxes. Specialist instruments are optional, if a student question needs them.",
        connect: "Not needed yet.",
        evidence: "Reasoning from the student's own data.",
      },
      innovate: {
        name: "Innovate",
        line: "Get feedback and improve the design",
        guide: ["Start with what the data has not answered.", "Ask the expert for questions, not a final answer.", "Change one feature only, then test again with the control model."],
        students: ["Present their data and receive feedback.", "Revise the design and give the reason.", "Test the second version."],
        choice: "Which feature to change. A group may keep its design if the evidence supports it.",
        ready: ["Test and improvement steps in the Cool School lesson", "A LocalConnect enquiry to copy"],
        proposed: ["Feedback record", "Second-test data sheet"],
        equipment: "The same models and thermometers.",
        connect: "One expert link if it helps: at school, on a visit or online. You choose and make the contact.",
        evidence: "Decision-making and collaboration, seen for each student.",
      },
      communicate: {
        name: "Communicate and Act",
        line: "Recommend, assess and reflect",
        guide: ["Ask for a claim, the evidence and the limits of that evidence.", "Give every student their own task, even after group work.", "Accept “no clear effect” when the test was honest."],
        students: ["Present a recommendation to the school.", "Complete a final task on their own.", "Write what changed their thinking."],
        choice: "How to present: a poster, a short talk or a demonstration.",
        ready: ["The rubric in the Cool School lesson", "Task after: The hot canteen (PBD Instruments)"],
        proposed: ["Presentation guide"],
        equipment: "Both versions of the model and the students' graphs.",
        connect: "Invite the expert to hear the presentations, if suitable.",
        evidence: "Each student's answer to the task after, in ordinary PBD.",
      },
    },
  },
};
