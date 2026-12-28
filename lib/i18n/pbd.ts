import type { Competency } from "../pbd";
import type { ToolId } from "../toolkit";
import type { Lang } from "./index";

type Row = [science: string, esd: string];
type Task = { name: string; story: string; models: { control: string; roof: string; shade: string }; info: string[]; questions: [string, string, string, string] };
/**
 * Every word of MEASURE: the page, the three PDFs and the showcase share it, so they cannot disagree. The Science
 * column is the owner's summary of a usual progression, not text from the DSKP. The ESD column is proposed guidance.
 */
type Words = {
  message: string; intro: string; get: string; tools: Record<ToolId, { name: string; text: string; button: string }>;
  competencies: Record<Competency, string>;
  /** What an evaluator could agree to look for. Seen or not seen: it is not a scale. */
  criteria: Record<"systems-thinking" | "critical-thinking" | "integrated-problem-solving", { look: string; agreed: string }>;
  rubric: { title: string; tp: string; science: string; scienceNote: string; esd: string; esdNote: string; rows: Record<1 | 2 | 3 | 4 | 5 | 6, Row>; read: string; status: string };
  roles: { title: string; teacher: string; teacherItems: string[]; evaluator: string; evaluatorItems: string[]; note: string };
  noExtra: string;
  guide: { title: string; idea: string; ideaText: string[]; how: string; howItems: string[]; standards: string; standardsText: string; standardsItems: string[]; standardsNote: string; pick: string; pickText: string; use: string; useItems: string[]; compare: string; compareItems: string[]; next: string; nextItems: string[]; not: string; notItems: string[] };
  instruments: { title: string; about: string; choose: [string, string][]; student: string; before: Task; after: Task; table: string; minute: string; invented: string; answer: string; teacherOnly: string; marking: string; markingHead: [string, string, string]; marks: [string, string, string][]; markingNote: string; other: string; oral: string; oralItems: string[]; observe: string; observeItems: string[]; experiment: string; experimentItems: string[]; project: string; projectItems: string[]; reflect: string; reflectItems: string[] };
  evidence: { title: string; intro: string; question: string; before: string; beforeText: string; after: string; afterText: string; why: string; whyItems: [string, string][]; support: string; supportText: string[]; where: string; whereHead: [string, string, string]; whereRows: [string, string, string][]; programme: string; programmeText: string; sum: [string, string, string]; sumNote: string };
  draft: string; unesco: string; illustrative: string;
};

export const PBD_TEXT: Record<Lang, Words> = {
  ms: {
    message: "Satu pentaksiran. Penguasaan kurikulum dan kompetensi kelestarian.",
    intro: "Guna PBD yang cikgu sudah jalankan. Tiada skor, borang atau laporan tambahan.",
    get: "Muat turun",
    tools: {
      guide: { name: "Panduan Guru", text: "Cara melihat ESD dalam PBD sedia ada", button: "Muat Turun Panduan Guru" },
      instruments: { name: "Instrumen PBD", text: "Soalan, tugasan dan satu panduan menanda", button: "Muat Turun Instrumen PBD" },
      evidence: { name: "Evidens PBD", text: "Contoh kerja murid sebelum dan selepas", button: "Muat Turun Evidens PBD" },
    },
    competencies: { "systems-thinking": "Pemikiran sistem", "critical-thinking": "Pemikiran kritis", "integrated-problem-solving": "Penyelesaian masalah bersepadu", collaboration: "Kolaborasi" },
    criteria: {
      "systems-thinking": { look: "Murid mengaitkan haba, penggunaan tenaga, alam sekitar dan kesejahteraan manusia.", agreed: "Menerangkan sekurang-kurangnya dua hubungan sebab dan akibat antara empat perkara itu." },
      "critical-thinking": { look: "Murid menggunakan data dan menyoal apa yang data itu boleh buktikan.", agreed: "Menggunakan sekurang-kurangnya satu bacaan ujian dan menyatakan satu had bukti." },
      "integrated-problem-solving": { look: "Murid membandingkan penyelesaian dan mewajarkan pilihan.", agreed: "Membandingkan dua penyelesaian dari segi kos, alam sekitar dan kesejahteraan, kemudian mewajarkan satu." },
    },
    rubric: {
      title: "Panduan bersepadu PBD–ESD", tp: "TP", science: "Penguasaan Sains", scienceNote: "Ringkasan, bukan petikan DSKP", esd: "Kompetensi Kelestarian (ESD)", esdNote: "Cadangan GreenSTEM, bukan standard KPM",
      rows: {
        1: ["Murid boleh menyatakan konsep asas haba.", "Murid boleh mengenal pasti isu pembaziran tenaga."],
        2: ["Murid boleh menerangkan proses pemindahan haba.", "Murid boleh menerangkan hubungan antara haba dan penggunaan tenaga."],
        3: ["Murid boleh mengaplikasikan konsep haba dalam penyiasatan.", "Murid boleh mencadangkan amalan penjimatan tenaga dalam kehidupan harian."],
        4: ["Murid boleh menganalisis data eksperimen berkaitan haba.", "Murid boleh menganalisis hubungan antara suhu, penggunaan tenaga dan kesan terhadap alam sekitar."],
        5: ["Murid boleh menilai keberkesanan kaedah mengurangkan pemindahan haba.", "Murid boleh menilai alternatif penyelesaian berdasarkan bukti, kos, alam sekitar dan kesejahteraan manusia."],
        6: ["Murid boleh mereka cipta penyelesaian menggunakan konsep haba.", "Murid boleh mereka bentuk penyelesaian lestari, menilai implikasinya dan mencadangkan tindakan penambahbaikan."],
      },
      read: "Baca setiap lajur secara berasingan. Murid mungkin kuat dalam Sains tetapi belum menunjukkan bukti ESD, atau sebaliknya. TP rasmi ditentukan oleh cikgu berdasarkan DSKP. Lajur ESD tidak menukar TP itu.",
      status: "Cadangan. Belum disahkan oleh pakar kurikulum atau guru. Bukan standard rasmi KPM.",
    },
    roles: {
      title: "Siapa buat apa",
      teacher: "Guru", teacherItems: ["Menjalankan PBD seperti biasa.", "Menggunakan soalan dan panduan ini jika sesuai.", "Membuat pertimbangan profesional.", "Menyimpan evidens sedia ada mengikut amalan sekolah."],
      evaluator: "Penilai program (cadangan perintis)", evaluatorItems: ["Menetapkan kriteria bagi setiap kompetensi sebelum pentaksiran.", "Menyemak sampel kerja murid tanpa nama, dengan kebenaran.", "Membandingkan bukti murid yang sama, sebelum dan selepas.", "Melaporkan angka kumpulan sahaja."],
      note: "Kerja penilai mesti dilantik dan dibiayai. Ia tidak dipindahkan kepada guru.",
    },
    noExtra: "Tiada apa-apa perlu dihantar kepada GreenSTEM.",
    guide: {
      title: "Panduan Guru",
      idea: "Satu aktiviti, satu pentaksiran", ideaText: ["GreenSTEM tidak menambah sistem pentaksiran. Murid menjawab soalan Sains tentang masalah kelestarian yang sebenar. Jawapan yang sama menunjukkan penguasaan Sains dan kompetensi kelestarian.", "Cikgu tidak perlu menanda dua kali, memberi skor ESD atau mengisi laporan lain."],
      how: "Bagaimana ESD masuk ke dalam pelajaran Cool School", howItems: ["Murid menyiasat bagaimana haba memasuki model bilik darjah.", "Mereka membandingkan penyelesaian pasif menggunakan data sendiri.", "Mereka menimbang kos, tenaga, alam sekitar dan keselesaan sebelum membuat cadangan."],
      standards: "Rujukan kurikulum", standardsText: "DSKP KSSM Sains Tingkatan 2, bidang 9.0 Haba. Bahagian yang paling hampir:",
      standardsItems: ["9.1 Suhu dan haba", "9.2 Pengaliran haba dan keseimbangan haba", "9.4 Penyerapan dan pembebasan haba, termasuk reka bentuk bangunan hijau", "Standard prestasi bidang ini, TP1 hingga TP6, di halaman 81"],
      standardsNote: "Nombor ini dibaca daripada salinan DSKP dalam talian pada 28 Disember 2026. Semak dengan DSKP rasmi di sekolah sebelum digunakan. Tajuk di atas diringkaskan.",
      pick: "Kompetensi UNESCO yang dipilih", pickText: "UNESCO menyenaraikan lapan. Pelajaran ini memilih tiga yang boleh dilihat dalam tugasannya.",
      use: "Cara menggunakan panduan bersepadu", useItems: ["Baca atau dengar jawapan murid sekali.", "Tentukan TP Sains mengikut DSKP dan pertimbangan cikgu, seperti biasa.", "Dalam jawapan yang sama, perhatikan bukti ESD di lajur kanan.", "Beri maklum balas tentang satu perkara Sains dan satu perkara kelestarian."],
      compare: "Jika mahu melihat perubahan", compareItems: ["Guna tugasan perpustakaan sebelum dan tugasan kantin selepas pelajaran, sebagai sebahagian daripada PdP.", "Lihat perkara yang sama dalam kedua-dua jawapan.", "Jangan simpulkan peningkatan ESD daripada kenaikan TP Sains."],
      next: "Guna dapatan untuk PdP seterusnya", nextItems: ["Hubungan antara perkara lemah? Lukis peta sebab dan akibat bersama murid.", "Data tidak digunakan? Minta setiap cadangan disertakan satu bacaan.", "Hanya kos dibincangkan? Tanya siapa yang mendapat manfaat dan siapa yang terkesan."],
      not: "Yang tidak perlu dibuat", notItems: ["Tiada skor ESD, jumlah markah atau gred tambahan.", "Tiada borang individu atau pemindahan skor ke Excel.", "Tiada kerja murid perlu dihantar kepada GreenSTEM."],
    },
    instruments: {
      title: "Instrumen PBD", about: "Pilih yang sesuai sahaja. Semuanya boleh menggantikan soalan atau tugasan yang cikgu sudah rancang.",
      choose: [["Bertulis", "Dua tugasan setara, empat soalan"], ["Lisan", "Soalan pendek semasa aktiviti"], ["Pemerhatian", "Perkara yang boleh dilihat"], ["Eksperimen, projek dan refleksi", "Guna lembaran kerja sedia ada"]],
      student: "Nama atau kod, mengikut amalan sekolah: ________________   Kelas: __________   Tarikh: __________",
      before: {
        name: "Tugasan sebelum: Perpustakaan yang panas", story: "Perpustakaan sekolah terasa panas pada waktu tengah hari. Enam kipas dipasang lima jam sehari. Tiga model kadbod yang sama saiz diuji di bawah lampu yang sama. Setiap penyelesaian mengubah satu perkara sahaja.",
        models: { control: "Model asal: bumbung gelap", roof: "Penyelesaian 1: bumbung cerah", shade: "Penyelesaian 2: teduhan" },
        info: ["Bumbung cerah: RM900, dicat semula setiap 3 tahun. Pantulan cahaya mungkin menyilaukan kelas sebelah.", "Teduhan: RM1,300, dibersihkan setiap tahun. Ruang membaca mungkin menjadi lebih gelap."],
        questions: ["Terangkan bagaimana haba memasuki perpustakaan.", "Terangkan hubungan antara suhu perpustakaan, penggunaan elektrik dan kesan terhadap alam sekitar.", "Bandingkan dua penyelesaian menggunakan bukti daripada jadual.", "Cadangkan satu penyelesaian. Pertimbangkan kos, penggunaan tenaga, alam sekitar dan kesejahteraan murid."],
      },
      after: {
        name: "Tugasan selepas: Kantin yang panas", story: "Kantin sekolah terasa panas pada waktu rehat. Enam kipas dipasang lima jam sehari. Tiga model kadbod yang sama saiz diuji di bawah lampu yang sama. Setiap penyelesaian mengubah satu perkara sahaja.",
        models: { control: "Model asal: bumbung gelap", roof: "Penyelesaian 1: bumbung cerah", shade: "Penyelesaian 2: teduhan" },
        info: ["Bumbung cerah: RM950, dicat semula setiap 3 tahun. Pantulan cahaya mungkin menyilaukan dewan sebelah.", "Teduhan: RM1,200, dibersihkan setiap tahun. Kawasan peniaga mungkin menjadi lebih gelap."],
        questions: ["Terangkan bagaimana haba memasuki kantin.", "Terangkan hubungan antara suhu kantin, penggunaan elektrik dan kesan terhadap alam sekitar.", "Bandingkan dua penyelesaian menggunakan bukti daripada jadual.", "Cadangkan satu penyelesaian. Pertimbangkan kos, penggunaan tenaga, alam sekitar dan kesejahteraan murid."],
      },
      table: "Suhu udara di dalam model (°C)", minute: "Minit", invented: "Semua bacaan dan kos ialah ilustrasi rekaan.", answer: "Jawab sendiri", teacherOnly: "UNTUK GURU SAHAJA",
      marking: "Apa yang dicari dalam setiap jawapan", markingHead: ["Soalan", "Bukti Sains", "Bukti ESD dalam jawapan yang sama"],
      marks: [
        ["1. Haba masuk", "Menamakan sinaran, konduksi atau perolakan dan mengaitkannya dengan bahagian bangunan yang betul.", "Belum dicari dalam soalan ini."],
        ["2. Hubungan", "Mengaitkan pengaliran haba dengan suhu di dalam bangunan.", "Pemikiran sistem: menerangkan sekurang-kurangnya dua hubungan antara haba, tenaga, alam sekitar dan kesejahteraan."],
        ["3. Bandingkan", "Mengira kenaikan suhu, membandingkannya dengan model asal, dan menyoal bacaan ganjil pada minit 10.", "Pemikiran kritis: menyatakan apa yang tidak dapat dibuktikan oleh ujian model."],
        ["4. Cadangkan", "Menyokong cadangan dengan keputusan ujian dan konsep haba.", "Penyelesaian masalah bersepadu: menimbang kos, tenaga, alam sekitar dan kesejahteraan, kemudian mewajarkan pilihan."],
      ],
      markingNote: "Tanda sekali sahaja. Soalan tidak dipautkan kepada satu TP tertentu; cikgu menilai keseluruhan evidens.",
      other: "Instrumen lain", oral: "Soalan lisan", oralItems: ["Dari mana haba masuk ke dalam model kamu? Bagaimana kamu tahu?", "Jika kelas lebih panas, apa yang berlaku kepada bil elektrik? Dan selepas itu?", "Siapa yang mendapat manfaat daripada pilihan kamu? Siapa yang mungkin tidak setuju?"],
      observe: "Pemerhatian semasa aktiviti", observeItems: ["Mengubah satu perkara sahaja dan mengekalkan yang lain.", "Merekod bacaan sebenar, termasuk yang ganjil.", "Mendengar cadangan rakan dan menyokong pendapat dengan data."],
      experiment: "Rekod eksperimen", experimentItems: ["Guna Bahagian C hingga F dalam lembaran kerja Cool School.", "Cari ujian yang adil, kiraan yang betul dan tafsiran data."],
      project: "Kriteria projek", projectItems: ["Penyelesaian menggunakan konsep haba yang betul.", "Sekurang-kurangnya dua pilihan dibandingkan dengan bukti.", "Kos, alam sekitar dan kesejahteraan ditimbang.", "Had ujian model dinyatakan, bersama langkah seterusnya."],
      reflect: "Refleksi murid", reflectItems: ["Apa yang mengubah pemikiran saya?", "Apa yang saya masih belum pasti?", "Satu perkara yang boleh dibuat oleh sekolah kami ialah …"],
    },
    evidence: {
      title: "Evidens PBD", intro: "Evidens ialah kerja murid yang sudah ada: jawapan bertulis, perbualan, lembaran kerja atau projek. Tiada borang evidens tambahan.",
      question: "Soalan 4: Cadangkan satu penyelesaian untuk kelas yang panas.",
      before: "Sebelum pembelajaran", beforeText: "“Pasang lebih banyak penghawa dingin.”",
      after: "Selepas pembelajaran", afterText: "“Gunakan teduhan dan pengudaraan terlebih dahulu. Dapatan eksperimen menunjukkan teduhan boleh mengurangkan pemanasan model. Namun, kos pemasangan, pencahayaan, keselesaan murid dan penggunaan elektrik sebenar perlu dipertimbangkan.”",
      why: "Mengapa jawapan kedua lebih kuat", whyItems: [["Hubungan antara sistem", "Mengaitkan haba, elektrik dan keselesaan, bukan suhu sahaja."], ["Penaakulan berasaskan bukti", "Merujuk hasil eksperimen."], ["Pertukaran tiga dimensi", "Menyebut kos, cahaya, keselesaan dan elektrik."], ["Penyelesaian masalah bersepadu", "Memilih langkah pertama dan menyatakan apa yang masih perlu disemak."]],
      support: "Bagaimana evidens ini membantu", supportText: ["Sains: jawapan ini menggunakan dapatan eksperimen untuk menilai cara mengurangkan haba. Cikgu menentukan TP selepas melihat semua evidens murid.", "ESD: jawapan ini menunjukkan ketiga-tiga kompetensi yang dipilih. Ini catatan maklum balas, bukan markah.", "Langkah seterusnya: minta murid menyatakan bacaan sebenar dan siapa yang terkesan oleh cadangan itu."],
      where: "Di mana evidens lain boleh dilihat", whereHead: ["Kerja sedia ada", "Bukti Sains", "Bukti ESD"],
      whereRows: [["Lembaran kerja, Bahagian F", "Menerangkan keputusan dengan sinaran, konduksi atau perolakan", "Menyatakan jika keputusan tidak jelas"], ["Lembaran kerja, Bahagian G", "Menggunakan data kelas", "Membandingkan kos dan kesan alam sekitar"], ["Perbualan dalam kumpulan", "Menerangkan ujian yang adil", "Menimbang siapa yang terkesan"], ["Pembentangan projek", "Menyokong reka bentuk dengan data", "Mencadangkan tindakan dan had bukti"]],
      programme: "Untuk penilai program sahaja", programmeText: "Contoh ilustrasi, bukan dapatan sebenar. Kriteria pemikiran sistem dipersetujui dahulu. Kerja 30 murid yang sama disemak sebelum dan selepas PdP.",
      sum: ["Sebelum: 10 daripada 30 murid, 33.3%", "Selepas: 24 daripada 30 murid, 80%", "Perubahan: +46.7 mata peratusan"], sumNote: "Tanpa kumpulan perbandingan, perubahan ini tidak membuktikan puncanya. Kaedah ini belum disahkan.",
    },
    draft: "DRAF UNTUK SEMAKAN. Belum disemak oleh guru Sains, pakar kurikulum atau pakar pentaksiran.",
    unesco: "Kompetensi: UNESCO (2017), Education for Sustainable Development Goals: Learning Objectives, halaman 10. Terjemahan tidak rasmi.",
    illustrative: "Contoh ilustrasi, bukan dapatan sebenar GreenSTEM.",
  },
  en: {
    message: "One assessment. Curriculum mastery and sustainability competencies.",
    intro: "Use the PBD you already do. No extra score, form or report.",
    get: "Download",
    tools: {
      guide: { name: "Teacher Guide", text: "How to see ESD in your existing PBD", button: "Download the Teacher Guide" },
      instruments: { name: "PBD Assessment Instruments", text: "Questions, tasks and one marking guide", button: "Download the PBD Instruments" },
      evidence: { name: "PBD Learning Evidence", text: "Examples of student work before and after", button: "Download the Learning Evidence" },
    },
    competencies: { "systems-thinking": "Systems thinking", "critical-thinking": "Critical thinking", "integrated-problem-solving": "Integrated problem-solving", collaboration: "Collaboration" },
    criteria: {
      "systems-thinking": { look: "The student links heat, energy use, the environment and human wellbeing.", agreed: "Explains at least two cause-and-effect links between those four things." },
      "critical-thinking": { look: "The student uses data and questions what the data can prove.", agreed: "Uses at least one test reading and states one limit of the evidence." },
      "integrated-problem-solving": { look: "The student compares solutions and justifies a choice.", agreed: "Compares two solutions on cost, environment and wellbeing, then justifies one." },
    },
    rubric: {
      title: "Integrated PBD–ESD guide", tp: "TP", science: "Science mastery", scienceNote: "A summary, not DSKP text", esd: "Sustainability competency (ESD)", esdNote: "Proposed by GreenSTEM, not a KPM standard",
      rows: {
        1: ["The student can state basic ideas about heat.", "The student can identify an issue of wasted energy."],
        2: ["The student can explain how heat is transferred.", "The student can explain the link between heat and energy use."],
        3: ["The student can apply ideas about heat in an investigation.", "The student can suggest ways to save energy in daily life."],
        4: ["The student can analyse experimental data about heat.", "The student can analyse the links between temperature, energy use and environmental impact."],
        5: ["The student can evaluate how well a method reduces heat transfer.", "The student can evaluate alternative solutions using evidence, cost, the environment and human wellbeing."],
        6: ["The student can create a solution using ideas about heat.", "The student can design a sustainable solution, evaluate its implications and suggest improvements."],
      },
      read: "Read each column separately. A student may be strong in Science without yet showing ESD evidence, or the reverse. You decide the official TP from the DSKP. The ESD column does not change that TP.",
      status: "A proposal. Not validated by curriculum experts or teachers. Not an official KPM standard.",
    },
    roles: {
      title: "Who does what",
      teacher: "Teacher", teacherItems: ["Carries out PBD as usual.", "Uses these questions and this guide where they fit.", "Makes the professional judgement.", "Keeps existing evidence as the school already does."],
      evaluator: "Programme evaluator (proposed pilot)", evaluatorItems: ["Sets the criterion for each competency before the assessment.", "Reviews a sample of student work without names, with permission.", "Compares the same students' evidence before and after.", "Reports group figures only."],
      note: "The evaluator's work must be assigned and paid for. It does not pass to teachers.",
    },
    noExtra: "Nothing has to be sent to GreenSTEM.",
    guide: {
      title: "Teacher Guide",
      idea: "One activity, one assessment", ideaText: ["GreenSTEM does not add an assessment system. Students answer Science questions about a real sustainability problem. The same answer shows Science mastery and sustainability competency.", "You do not mark twice, give an ESD score or fill in another report."],
      how: "How ESD enters the Cool School lesson", howItems: ["Students investigate how heat gets into a model classroom.", "They compare passive solutions using their own data.", "They weigh cost, energy, the environment and comfort before making a recommendation."],
      standards: "Curriculum reference", standardsText: "DSKP KSSM Science Form 2, area 9.0 Heat. The parts closest to this lesson:",
      standardsItems: ["9.1 Temperature and heat", "9.2 Heat flow and thermal equilibrium", "9.4 Types of surface with heat absorption and release, including designs such as a green building", "The performance standard for this area, TP1 to TP6, on page 81"],
      standardsNote: "These numbers were read from an online copy of the DSKP on 28 December 2026. Check them against your school's official DSKP before use. The titles above are shortened and translated.",
      pick: "The UNESCO competencies chosen", pickText: "UNESCO lists eight key competencies for sustainability. This lesson uses only three, because its tasks can show evidence for all three.",
      use: "How to use the integrated guide", useItems: ["Read or listen to the student's answer once.", "Decide the Science TP from the DSKP and your judgement, as usual.", "In the same answer, notice the ESD evidence in the right-hand column.", "Give feedback on one point of Science and one point of sustainability."],
      compare: "If you want to see change", compareItems: ["Use the library task before and the canteen task after the lesson, as part of normal teaching.", "Look for the same thing in both answers.", "Do not conclude that ESD improved because the Science TP rose."],
      next: "Use what you find in the next lesson", nextItems: ["Weak links between things? Draw a cause-and-effect map with students.", "Data not used? Ask for one reading with every recommendation.", "Only cost discussed? Ask who benefits and who is affected."],
      not: "What you do not have to do", notItems: ["No ESD score, total mark or extra grade.", "No individual form, and no scores to copy into Excel.", "No student work to send to GreenSTEM."],
    },
    instruments: {
      title: "PBD Assessment Instruments", about: "Choose only what fits. Any of these can replace a question or task you already planned.",
      choose: [["Written", "Two comparable tasks, four questions"], ["Oral", "Short questions during the activity"], ["Observation", "Things you can see"], ["Experiment, project and reflection", "Use the existing worksheet"]],
      student: "Name or code, as your school does: ________________   Class: __________   Date: __________",
      before: {
        name: "Task before: The hot library", story: "The school library feels hot at midday. Six fans run for five hours a day. Three cardboard models of the same size were tested under the same lamp. Each solution changes one thing only.",
        models: { control: "Original model: dark roof", roof: "Solution 1: light roof", shade: "Solution 2: shade" },
        info: ["Light roof: RM900, painted again every 3 years. Reflected light may dazzle the classroom next door.", "Shade: RM1,300, cleaned every year. The reading area may become darker."],
        questions: ["Explain how heat enters the library.", "Explain the relationship between the library's temperature, electricity use and environmental impact.", "Compare the two solutions using evidence from the table.", "Recommend one solution. Consider cost, energy use, the environment and students' wellbeing."],
      },
      after: {
        name: "Task after: The hot canteen", story: "The school canteen feels hot at break time. Six fans run for five hours a day. Three cardboard models of the same size were tested under the same lamp. Each solution changes one thing only.",
        models: { control: "Original model: dark roof", roof: "Solution 1: light roof", shade: "Solution 2: shade" },
        info: ["Light roof: RM950, painted again every 3 years. Reflected light may dazzle the hall next door.", "Shade: RM1,200, cleaned every year. The food sellers' area may become darker."],
        questions: ["Explain how heat enters the canteen.", "Explain the relationship between the canteen's temperature, electricity use and environmental impact.", "Compare the two solutions using evidence from the table.", "Recommend one solution. Consider cost, energy use, the environment and students' wellbeing."],
      },
      table: "Air temperature inside the model (°C)", minute: "Minute", invented: "All readings and costs are invented illustrations.", answer: "Answer on your own", teacherOnly: "FOR TEACHERS ONLY",
      marking: "What to look for in each answer", markingHead: ["Question", "Science evidence", "ESD evidence in the same answer"],
      marks: [
        ["1. Heat enters", "Names radiation, conduction or convection and links it to the right part of the building.", "Not looked for in this question."],
        ["2. Relationship", "Links heat flow to the temperature inside the building.", "Systems thinking: explains at least two links between heat, energy, the environment and wellbeing."],
        ["3. Compare", "Works out the temperature rises, compares them with the original model, and questions the odd reading at minute 10.", "Critical thinking: states what a model test cannot prove."],
        ["4. Recommend", "Supports the recommendation with test results and ideas about heat.", "Integrated problem-solving: weighs cost, energy, the environment and wellbeing, then justifies a choice."],
      ],
      markingNote: "Mark once. No question is tied to one TP; you judge the evidence as a whole.",
      other: "Other instruments", oral: "Oral questions", oralItems: ["Where does heat enter your model? How do you know?", "If the classroom is hotter, what happens to the electricity bill? And after that?", "Who benefits from your choice? Who might disagree?"],
      observe: "Observation during the activity", observeItems: ["Changes one thing only and keeps the rest the same.", "Records real readings, including odd ones.", "Listens to others' ideas and supports an opinion with data."],
      experiment: "Experiment record", experimentItems: ["Use Parts C to F of the Cool School worksheet.", "Look for a fair test, correct sums and interpretation of data."],
      project: "Project criteria", projectItems: ["The solution uses correct ideas about heat.", "At least two options are compared with evidence.", "Cost, the environment and wellbeing are weighed.", "The limits of a model test are stated, with a next step."],
      reflect: "Student reflection", reflectItems: ["What changed my thinking?", "What am I still unsure about?", "One thing our school could do is …"],
    },
    evidence: {
      title: "PBD Learning Evidence", intro: "Evidence is student work that already exists: written answers, talk, worksheets or projects. There is no extra evidence form.",
      question: "Question 4: Recommend a solution for a hot classroom.",
      before: "Before learning", beforeText: "“Install more air conditioners.”",
      after: "After learning", afterText: "“Use shade and ventilation first. Our experiment shows that shade can reduce heating in the model. But installation cost, lighting, students' comfort and real electricity use must be considered.”",
      why: "Why the second answer is stronger", whyItems: [["Relationships between systems", "Links heat, electricity and comfort, not temperature alone."], ["Evidence-based reasoning", "Refers to the experiment's results."], ["Trade-offs in three dimensions", "Mentions cost, light, comfort and electricity."], ["Integrated problem-solving", "Chooses a first step and says what still has to be checked."]],
      support: "How this evidence helps", supportText: ["Science: the answer uses experimental findings to evaluate a way to reduce heat. You decide the TP after looking at all of the student's evidence.", "ESD: the answer shows all three chosen competencies. This is a note for feedback, not a mark.", "Next step: ask the student for an actual reading, and for who is affected by the recommendation."],
      where: "Where else evidence can be seen", whereHead: ["Existing work", "Science evidence", "ESD evidence"],
      whereRows: [["Worksheet, Part F", "Explains the results with radiation, conduction or convection", "Says when a result is unclear"], ["Worksheet, Part G", "Uses the class's data", "Compares cost and environmental impact"], ["Group talk", "Explains a fair test", "Weighs who is affected"], ["Project presentation", "Supports the design with data", "Recommends an action and states the limits"]],
      programme: "For the programme evaluator only", programmeText: "An illustration, not real findings. The criterion for systems thinking is agreed first. The work of the same 30 students is reviewed before and after the lesson.",
      sum: ["Before: 10 of 30 students, 33.3%", "After: 24 of 30 students, 80%", "Change: +46.7 percentage points"], sumNote: "Without a comparison group, this change does not prove its cause. The method has not been validated.",
    },
    draft: "DRAFT FOR REVIEW. Not yet reviewed by a Science teacher, a curriculum expert or an assessment expert.",
    unesco: "Competencies: UNESCO (2017), Education for Sustainable Development Goals: Learning Objectives, page 10.",
    illustrative: "An illustration, not real GreenSTEM findings.",
  },
};
