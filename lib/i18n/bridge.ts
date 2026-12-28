import type { ContextId, HasProgramme, ProgrammeId, ResourceId, Stage, TopicId } from "../bridge";
import type { Lang } from "./index";

/** One sustainability context, short enough to read while planning. All of it is a suggestion for a teacher to check. */
type Context = {
  name: string;
  /** Why this context may suit a topic. */
  links: Partial<Record<TopicId, string>>;
  concepts: string[];
  question: string;
  /** Environmental, social, economic. */
  objectives: [string, string, string];
  lesson: string;
  project: string;
  evidence: string;
  uses: Record<ResourceId, string>;
};
type Words = {
  titles: { curriculum: string; programme: string };
  intros: { curriculum: string; programme: string };
  subject: string; science: string; scienceOnly: string; level: string; form: string; topic: string; sample: string; loading: string;
  contextTitle: string; suggested: string; suggestedNote: string;
  hasTitle: string; has: Record<HasProgramme, string>; noProblem: string;
  themeTitle: string; otherTheme: string; otherNote: string;
  programmeTitle: string; optional: string; name: string; programmes: Record<ProgrammeId, string>; nameNote: string;
  activity: string; activityHint: string; resources: string; resourceNames: Record<ResourceId, string>; memory: string;
  linkTitle: string; otherLink: string;
  planTitle: string; question: string; concepts: string; objectives: string; dimensions: [string, string, string]; ownObjective: string;
  usesTitle: string; usesActivity: string; stages: Record<Stage, string>; usesNone: string; usesOther: Record<ResourceId, string>; back: string; backText: string;
  localTitle: string; localItems: string[];
  activities: string; asLesson: string; asProject: string; evidence: string; evidenceNote: string; esd: string;
  approach: string; lesson: string; project: string; prepared: { plain: string; programme: string }; preparedNote: { plain: string; programme: string };
  toPrepare: string; fillForm: string; formOnly: string; projectOpen: string; projectOnly: string; unavailable: string;
  support: string; carryTitle: string; carryNote: string; edit: string;
  contexts: Record<ContextId, Context>;
};

export const BRIDGE_TEXT: Record<Lang, Words> = {
  ms: {
    titles: { curriculum: "Rancang PdP", programme: "Integrasikan Program Kelestarian" },
    intros: { curriculum: "Mulakan dengan topik yang cikgu akan ajar.", programme: "Mulakan dengan program yang sudah ada di sekolah cikgu." },
    subject: "Mata pelajaran", science: "Sains", scienceOnly: "Prototaip ini menyediakan Sains sahaja.", level: "Tingkatan", form: "Tingkatan {n}", topic: "Topik", sample: "Rekod sampel, bukan DSKP rasmi.", loading: "Topik tidak dapat dimuatkan sekarang.",
    contextTitle: "Konteks kelestarian yang mungkin sesuai", suggested: "CADANGAN", suggestedNote: "Kaitan ini cadangan sahaja. Ia belum disahkan dengan DSKP rasmi. Semak DSKP sebelum mengajar.",
    hasTitle: "Adakah sekolah cikgu mempunyai program kelestarian yang berkaitan?", has: { yes: "Ya", no: "Tiada", unsure: "Tidak pasti" },
    noProblem: "Tiada masalah, cikgu! Pembelajaran kelestarian masih boleh dirancang berdasarkan konteks sekolah dan sumber yang tersedia.",
    themeTitle: "Program itu tentang apa?", otherTheme: "Tema lain", otherNote: "Pilih topik yang cikgu rasa paling dekat. GreenSTEM tiada cadangan kaitan untuk tema ini.",
    programmeTitle: "Tentang program itu", optional: "pilihan", name: "Nama program", programmes: { ecoSchools: "Eco-Schools", slaas: "Sekolah Lestari – Anugerah Alam Sekitar", agency: "Program agensi kerajaan", ngo: "Program NGO atau industri", school: "Inisiatif sekolah sendiri", other: "Program lain" },
    nameNote: "Nama sebagai rujukan sahaja, bukan rakan kongsi GreenSTEM. GreenSTEM tidak mengambil bahan atau data daripada program ini.",
    activity: "Aktiviti yang dijalankan", activityHint: "Contoh: audit tenaga setiap bulan. Jangan tulis nama murid.",
    resources: "Apa yang sudah ada dan boleh digunakan?", resourceNames: { materials: "Bahan PdP atau kempen", activities: "Aktiviti program", records: "Data dan rekod", facilities: "Peralatan dan kemudahan", partners: "Pakar atau rakan strategik" },
    memory: "Maklumat ini kekal di skrin ini sahaja. Ia tidak disimpan, dan tidak dihantar kepada AI.",
    linkTitle: "Topik kurikulum yang mungkin berkaitan", otherLink: "Pilih topik lain",
    planTitle: "Cadangan rancangan", question: "Soalan untuk murid", concepts: "Konsep STEM", objectives: "Objektif pembelajaran kelestarian", dimensions: ["Alam sekitar", "Sosial", "Ekonomi"], ownObjective: "Tulis objektif sendiri bagi alam sekitar, sosial dan ekonomi.",
    usesTitle: "Cara program sekolah digunakan dalam PdP", usesActivity: "Titik mula: {activity}",
    stages: { engage: "Libat", explore: "Teroka", explain: "Terang", elaborate: "Kembang", evaluate: "Nilai" }, usesNone: "Tandakan sumber yang sudah ada di atas untuk melihat cara menggunakannya.",
    usesOther: { materials: "Murid menyemak satu dakwaan dalam bahan program: apakah buktinya?", activities: "Gunakan satu aktiviti program sebagai masa mengumpul data.", records: "Tafsir satu rekod: apa yang boleh dan tidak boleh ditunjukkannya?", facilities: "Gunakan kemudahan itu untuk pemerhatian yang selamat bersama guru.", partners: "Minta maklum balas tentang cadangan murid." },
    back: "Kembali kepada program", backText: "Cadangan murid boleh dihantar kepada jawatankuasa program untuk dipertimbangkan dalam pelan tindakan sekolah.",
    localTitle: "Tanpa program pun boleh", localItems: ["Mulakan dengan satu masalah sebenar di sekolah.", "Gunakan bahan yang ada di makmal atau bahan terpakai.", "Alat khusus dan pakar adalah pilihan, bukan syarat."],
    activities: "Aktiviti pembelajaran", asLesson: "Satu pelajaran", asProject: "Satu projek", evidence: "Bukti pentaksiran", esd: "Kompetensi kelestarian (UNESCO) yang mungkin dilihat dalam PBD:", evidenceNote: "Bilangan aktiviti program bukan bukti pembelajaran murid. Taksir apa yang setiap murid tunjukkan.",
    approach: "Pilih pendekatan", lesson: "Pelajaran ESD-STEM Berfokus", project: "Pembelajaran Berasaskan Projek ESD Berpandu",
    prepared: { plain: "Buka pelajaran Cool School", programme: "Buka Cool School: Edisi Eco-Schools Energy" },
    preparedNote: { plain: "Pelajaran 120 minit yang sudah disediakan, dalam Bahasa Melayu. Boleh dibuka di luar talian.", programme: "Pelajaran 120 minit yang menggunakan rekod program sekolah, dalam Bahasa Melayu. Contoh rujukan Eco-Schools; boleh disesuaikan untuk program lain." },
    toPrepare: "Semak Persediaan PdP", fillForm: "Isi borang pelajaran", formOnly: "Tiada pelajaran siap untuk pilihan ini. Borang dibuka dengan pilihan cikgu; draf baharu memerlukan internet dan AI.",
    projectOpen: "Lihat projek berpandu", projectOnly: "Hanya projek Cool School telah disediakan. Gunakannya sebagai contoh.", unavailable: "Pelajaran ini tidak tersedia di sini sekarang.",
    support: "Perlukan bantuan?", carryTitle: "Daripada program sekolah", carryNote: "Cadangan ini mengiringi pelajaran. Draf AI tidak menerima maklumat program cikgu.", edit: "Ubah",
    contexts: {
      energy: {
        name: "Kecekapan tenaga",
        links: { "f2-haba-suhu": "Haba yang masuk ke dalam kelas mempengaruhi keperluan penyejukan.", "f3-elektrik-tenaga": "Murid boleh mengira penggunaan elektrik dan membandingkan cara mengurangkannya." },
        concepts: ["Pemindahan haba", "Tenaga elektrik", "Ujian adil"], question: "Bagaimanakah sekolah kita boleh menggunakan kurang elektrik tanpa menjejaskan pembelajaran?",
        objectives: ["Membandingkan dua cara mengurangkan penggunaan tenaga berdasarkan bukti.", "Menimbang siapa yang mendapat manfaat dan siapa yang mungkin kurang selesa.", "Menimbang kos pemasangan dengan kos penggunaan."],
        lesson: "Uji satu perubahan pasif pada model bilik darjah.", project: "Siasat, reka dan cadangkan penambahbaikan untuk sebuah bilik.", evidence: "Data ujian, penjelasan saintifik dan cadangan setiap murid.",
        uses: { materials: "Murid menyemak dakwaan dalam poster kempen: mana yang ada bukti?", activities: "Ahli rondaan tenaga menerangkan cara audit dibuat, kemudian murid mengukur dengan cara yang sama.", records: "Pilih bilik daripada laporan audit. Tafsir rekod elektrik: apa yang boleh dan tidak boleh ditunjukkannya?", facilities: "Gunakan termometer dan bilik sebenar sekolah untuk perbandingan.", partners: "Bentangkan cadangan kepada jawatankuasa atau pakar untuk maklum balas." },
      },
      waste: {
        name: "Pengurusan sisa dan kitar semula",
        links: { "f3-bahan-kitar-semula": "Murid boleh mengelaskan bahan dan menilai cara mengurus sisa sekolah." },
        concepts: ["Sifat bahan", "Pengasingan", "Kitar hayat bahan"], question: "Sisa yang manakah patut kita kurangkan dahulu, dan bagaimana?",
        objectives: ["Menilai dua cara mengurus satu jenis sisa berdasarkan bukti.", "Menimbang tugas pekerja, murid dan kejiranan.", "Membandingkan kos mengurangkan, mengguna semula dan mengitar semula."],
        lesson: "Kelaskan contoh sisa bersih dan bandingkan cara mengurusnya.", project: "Kaji sisa sekolah seminggu dan uji satu cara mengurangkannya.", evidence: "Jadual pengelasan, tafsiran data dan cadangan setiap murid.",
        uses: { materials: "Murid menyemak sama ada label tong menerangkan bahan dengan betul.", activities: "Gunakan hari kutipan sebagai masa mengumpul data.", records: "Tafsir rekod berat kutipan: naik kerana lebih dikitar, atau lebih banyak sisa?", facilities: "Gunakan stesen kitar semula untuk pemerhatian yang selamat.", partners: "Tanya pengumpul bahan: apa yang benar-benar diterima?" },
      },
      water: {
        name: "Penjimatan air",
        links: { "f1-air-larutan": "Murid boleh mengkaji kualiti air dan kegunaan yang sesuai." },
        concepts: ["Larutan", "Penulenan air", "Pengukuran isi padu"], question: "Di manakah sekolah kita boleh menggunakan kurang air dengan selamat?",
        objectives: ["Mengukur satu penggunaan air dan mencadangkan pengurangan.", "Menimbang kebersihan, kesihatan dan akses yang adil.", "Membandingkan kos pembaikan dengan kos air."],
        lesson: "Turas air keruh dan bincang kegunaan yang sesuai. Air itu tidak boleh diminum.", project: "Petakan penggunaan air sekolah dan uji satu penambahbaikan.", evidence: "Ukuran, penjelasan kaedah dan cadangan setiap murid.",
        uses: { materials: "Murid menyemak dakwaan dalam poster jimat air.", activities: "Gunakan rondaan paip bocor untuk mengumpul data.", records: "Tafsir bil atau bacaan meter air mengikut bulan.", facilities: "Gunakan tangki air hujan untuk pemerhatian bersama guru.", partners: "Minta pegawai air menyemak cadangan murid." },
      },
      garden: {
        name: "Kebun sekolah",
        links: { "f2-ekosistem": "Kebun menunjukkan saling bersandaran antara tumbuhan, haiwan dan tanah.", "f1-sel-organisma": "Murid boleh memerhati dan mengelaskan organisma di kebun." },
        concepts: ["Saling bersandaran", "Pengelasan organisma", "Pemboleh ubah pertumbuhan"], question: "Bagaimanakah kebun kita boleh menyokong lebih banyak kehidupan dan memberi manfaat kepada sekolah?",
        objectives: ["Menerangkan kesan satu perubahan kebun kepada hidupan.", "Menimbang siapa yang menjaga dan siapa yang menikmati hasil.", "Membandingkan kos bahan dengan hasil atau sisa yang dijimatkan."],
        lesson: "Perhati dan kelaskan organisma dalam satu petak kecil.", project: "Uji satu perubahan pada petak kebun selama beberapa minggu.", evidence: "Rekod pemerhatian, penjelasan dan cadangan setiap murid.",
        uses: { materials: "Gunakan label tanaman sebagai titik mula soalan murid.", activities: "Gunakan jadual menyiram untuk merancang ujian adil.", records: "Tafsir catatan pertumbuhan atau hasil tuaian.", facilities: "Gunakan dua petak kebun: satu diubah, satu kawalan.", partners: "Minta pekebun atau pegawai pertanian mengulas cadangan." },
      },
      biodiversity: {
        name: "Biodiversiti",
        links: { "f2-ekosistem": "Murid boleh mengkaji kepelbagaian hidupan dan sebab ia penting.", "f1-sel-organisma": "Murid boleh mengelaskan organisma mengikut ciri." },
        concepts: ["Biodiversiti", "Habitat", "Pensampelan"], question: "Hidupan apakah yang berkongsi sekolah kita, dan apakah yang diperlukannya?",
        objectives: ["Membandingkan hidupan di dua kawasan sekolah.", "Menimbang keselamatan, kegunaan kawasan dan nilai komuniti.", "Menimbang kos penjagaan kawasan hijau."],
        lesson: "Bandingkan bilangan jenis hidupan di dua petak. Perhati sahaja, jangan tangkap.", project: "Petakan hidupan sekolah dan cadangkan satu habitat kecil.", evidence: "Data pensampelan, tafsiran dan cadangan setiap murid.",
        uses: { materials: "Gunakan kad pengenalan spesies yang sedia ada.", activities: "Gunakan aktiviti menanam pokok untuk memilih kawasan kajian.", records: "Tafsir senarai spesies: adakah usaha pemerhatian sama setiap kali?", facilities: "Gunakan taman atau kolam sekolah dengan pengawasan guru.", partners: "Minta kumpulan alam semula jadi menyemak pengecaman spesies." },
      },
      food: {
        name: "Pengurusan sisa makanan",
        links: { "f3-bahan-kitar-semula": "Murid boleh menilai cara mengurus sisa pepejal, termasuk makanan.", "f2-ekosistem": "Pengurai mengembalikan nutrien kepada ekosistem." },
        concepts: ["Penguraian", "Kitaran nutrien", "Pengukuran jisim"], question: "Mengapakah makanan dibuang di kantin kita, dan apakah yang boleh berubah?",
        objectives: ["Mengukur sisa makanan dan menilai satu cara mengurangkannya.", "Menimbang budaya, pemakanan dan murid yang memerlukan makanan.", "Menganggar kos makanan yang terbuang."],
        lesson: "Tafsir data sisa makanan dan bandingkan pilihan mengurangkannya.", project: "Kaji sisa kantin dan uji satu perubahan bersama pengusaha kantin.", evidence: "Tafsiran data, penjelasan penguraian dan cadangan setiap murid.",
        uses: { materials: "Murid menyemak mesej kempen kantin dengan bukti.", activities: "Gunakan hari menimbang sisa sebagai masa mengumpul data.", records: "Tafsir rekod jisim sisa mengikut hari dan menu.", facilities: "Gunakan tong kompos untuk pemerhatian. Pakai sarung tangan dan basuh tangan.", partners: "Bincang cadangan murid dengan pengusaha kantin." },
      },
    },
  },
  en: {
    titles: { curriculum: "Plan Learning", programme: "Integrate Sustainability Initiatives" },
    intros: { curriculum: "Start with the topic you are going to teach.", programme: "Start with a programme your school already runs." },
    subject: "Subject", science: "Science", scienceOnly: "This prototype covers Science only.", level: "Form", form: "Form {n}", topic: "Topic", sample: "Sample records, not official DSKP.", loading: "Topics cannot be loaded at the moment.",
    contextTitle: "Sustainability contexts that may suit it", suggested: "SUGGESTED", suggestedNote: "These links are suggestions. They have not been checked against the official DSKP. Check it before teaching.",
    hasTitle: "Does your school have a related sustainability programme?", has: { yes: "Yes", no: "No", unsure: "Not sure" },
    noProblem: "No problem, teacher! Sustainability learning can still be planned around your school's context and the resources you have.",
    themeTitle: "What is the programme about?", otherTheme: "Another theme", otherNote: "Choose the topic you think is closest. GreenSTEM has no suggested link for this theme.",
    programmeTitle: "About the programme", optional: "optional", name: "Programme name", programmes: { ecoSchools: "Eco-Schools", slaas: "Sekolah Lestari – Anugerah Alam Sekitar", agency: "Government agency programme", ngo: "NGO or industry programme", school: "The school's own initiative", other: "Another programme" },
    nameNote: "Names are for reference only, not GreenSTEM partners. GreenSTEM does not fetch materials or data from these programmes.",
    activity: "The activity you run", activityHint: "Example: a monthly energy audit. Do not write students' names.",
    resources: "What do you already have that could be used?", resourceNames: { materials: "Teaching or campaign materials", activities: "Programme activities", records: "Data and records", facilities: "Equipment and facilities", partners: "Experts or strategic partners" },
    memory: "This stays on this screen only. It is not saved, and it is not sent to the AI.",
    linkTitle: "Curriculum topics that may be related", otherLink: "Choose another topic",
    planTitle: "Suggested plan", question: "Question for students", concepts: "STEM concepts", objectives: "Sustainability learning objectives", dimensions: ["Environmental", "Social", "Economic"], ownObjective: "Write your own environmental, social and economic objectives.",
    usesTitle: "How the school's programme is used in the lesson", usesActivity: "Starting point: {activity}",
    stages: { engage: "Engage", explore: "Explore", explain: "Explain", elaborate: "Elaborate", evaluate: "Evaluate" }, usesNone: "Tick what you already have, above, to see how to use it.",
    usesOther: { materials: "Students check one claim in the programme's materials: what is the evidence?", activities: "Use one programme activity as the time to gather data.", records: "Interpret one record: what can it show, and what can it not?", facilities: "Use the facility for safe observation with the teacher.", partners: "Ask for feedback on students' recommendations." },
    back: "Back to the programme", backText: "Students' recommendations can go to the programme committee, to be considered for the school's action plan.",
    localTitle: "It works without a programme", localItems: ["Start with one real problem at school.", "Use what the laboratory has, or reused materials.", "Specialist equipment and experts are options, not conditions."],
    activities: "Learning activities", asLesson: "One lesson", asProject: "One project", evidence: "Assessment evidence", esd: "Sustainability competencies (UNESCO) you may see during PBD:", evidenceNote: "The number of programme activities is not evidence of student learning. Assess what each student shows.",
    approach: "Choose an approach", lesson: "Focused ESD-STEM Lesson", project: "Guided ESD Project-Based Learning",
    prepared: { plain: "Open the Cool School lesson", programme: "Open Cool School: Eco-Schools Energy Edition" },
    preparedNote: { plain: "A prepared 120-minute lesson, in Bahasa Melayu. It opens offline.", programme: "A prepared 120-minute lesson that uses the school's programme records, in Bahasa Melayu. Eco-Schools is the example; it can be adapted for other programmes." },
    toPrepare: "Check What You Need", fillForm: "Fill in the lesson form", formOnly: "No finished lesson exists for this choice. The form opens with your choices; a new draft needs the internet and AI.",
    projectOpen: "See the guided project", projectOnly: "Only the Cool School project has been prepared. Use it as an example.", unavailable: "This lesson is not available here at the moment.",
    support: "Need support?", carryTitle: "From the school's programme", carryNote: "These suggestions go with the lesson. The AI draft does not receive your programme information.", edit: "Change",
    contexts: {
      energy: {
        name: "Energy efficiency",
        links: { "f2-haba-suhu": "Heat entering a classroom affects how much cooling it needs.", "f3-elektrik-tenaga": "Students can calculate electricity use and compare ways to reduce it." },
        concepts: ["Heat transfer", "Electrical energy", "Fair testing"], question: "How could our school use less electricity without harming learning?",
        objectives: ["Compare two ways to reduce energy use, using evidence.", "Weigh who benefits and who might be less comfortable.", "Weigh the cost of installing against the cost of using."],
        lesson: "Test one passive change on a model classroom.", project: "Investigate, design and recommend an improvement for one room.", evidence: "Each student's test data, scientific explanation and recommendation.",
        uses: { materials: "Students check the claims on a campaign poster: which have evidence?", activities: "Energy patrol members explain how the audit is done, then students measure the same way.", records: "Choose the room from the audit report. Interpret the electricity record: what can it show, and what can it not?", facilities: "Use the school's thermometers and a real room for comparison.", partners: "Present the recommendation to the committee or an expert for feedback." },
      },
      waste: {
        name: "Waste management and recycling",
        links: { "f3-bahan-kitar-semula": "Students can classify materials and evaluate ways to manage school waste." },
        concepts: ["Properties of materials", "Separation", "Life cycle of materials"], question: "Which waste should we reduce first, and how?",
        objectives: ["Evaluate two ways to manage one kind of waste, using evidence.", "Consider the work of cleaners, students and neighbours.", "Compare the cost of reducing, reusing and recycling."],
        lesson: "Classify clean samples of waste and compare ways to manage them.", project: "Study a week of school waste and test one way to reduce it.", evidence: "Each student's classification, interpretation of data and recommendation.",
        uses: { materials: "Students check whether the bin labels describe the materials correctly.", activities: "Use collection day as the time to gather data.", records: "Interpret the collection weights: more recycling, or more waste?", facilities: "Use the recycling station for safe observation.", partners: "Ask the collector which materials are really accepted." },
      },
      water: {
        name: "Water conservation",
        links: { "f1-air-larutan": "Students can study water quality and suitable uses." },
        concepts: ["Solutions", "Water purification", "Measuring volume"], question: "Where could our school safely use less water?",
        objectives: ["Measure one use of water and suggest a reduction.", "Consider hygiene, health and fair access.", "Compare the cost of repairs with the cost of water."],
        lesson: "Filter cloudy water and discuss suitable uses. It is not safe to drink.", project: "Map the school's water use and test one improvement.", evidence: "Each student's measurements, explanation of the method and recommendation.",
        uses: { materials: "Students check the claims on a water-saving poster.", activities: "Use the leaking-tap patrol to gather data.", records: "Interpret the water bill or meter readings by month.", facilities: "Observe the rainwater tank with the teacher.", partners: "Ask a water officer to review students' recommendations." },
      },
      garden: {
        name: "School garden",
        links: { "f2-ekosistem": "A garden shows how plants, animals and soil depend on each other.", "f1-sel-organisma": "Students can observe and classify organisms in the garden." },
        concepts: ["Interdependence", "Classifying organisms", "Variables in growth"], question: "How could our garden support more life and benefit the school?",
        objectives: ["Explain how one garden change affects living things.", "Consider who does the work and who enjoys the harvest.", "Compare the cost of materials with the harvest or waste avoided."],
        lesson: "Observe and classify organisms in one small plot.", project: "Test one change to a garden plot over several weeks.", evidence: "Each student's observations, explanation and recommendation.",
        uses: { materials: "Use the plant labels to start students' questions.", activities: "Use the watering rota to plan a fair test.", records: "Interpret growth notes or harvest records.", facilities: "Use two garden plots: one changed, one control.", partners: "Ask a gardener or agriculture officer to comment on the recommendation." },
      },
      biodiversity: {
        name: "Biodiversity",
        links: { "f2-ekosistem": "Students can study the variety of life and why it matters.", "f1-sel-organisma": "Students can classify organisms by their features." },
        concepts: ["Biodiversity", "Habitat", "Sampling"], question: "What lives in our school, and what does it need?",
        objectives: ["Compare living things in two areas of the school.", "Consider safety, how the area is used and what the community values.", "Consider the cost of looking after green areas."],
        lesson: "Compare how many kinds of living things are in two plots. Observe only; do not catch.", project: "Map the living things at school and propose one small habitat.", evidence: "Each student's sampling data, interpretation and recommendation.",
        uses: { materials: "Use species cards the school already has.", activities: "Use the tree-planting activity to choose the study area.", records: "Interpret the species list: was the same effort made each time?", facilities: "Use the school garden or pond, with the teacher supervising.", partners: "Ask a nature group to check the species identified." },
      },
      food: {
        name: "Food waste management",
        links: { "f3-bahan-kitar-semula": "Students can evaluate ways to manage solid waste, including food.", "f2-ekosistem": "Decomposers return nutrients to the ecosystem." },
        concepts: ["Decomposition", "Nutrient cycle", "Measuring mass"], question: "Why is food thrown away in our canteen, and what could change?",
        objectives: ["Measure food waste and evaluate one way to reduce it.", "Consider culture, nutrition and students who need food.", "Estimate the cost of the food thrown away."],
        lesson: "Interpret food waste data and compare ways to reduce it.", project: "Study canteen waste and test one change with the canteen operator.", evidence: "Each student's interpretation of data, explanation of decomposition and recommendation.",
        uses: { materials: "Students check the canteen campaign's message against evidence.", activities: "Use weighing day as the time to gather data.", records: "Interpret the waste record by day and menu.", facilities: "Observe the compost bin. Wear gloves and wash hands.", partners: "Discuss students' recommendations with the canteen operator." },
      },
    },
  },
};
