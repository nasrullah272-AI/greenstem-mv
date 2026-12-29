import type { DirectKey, Kit } from "../adapt";
import type { ArrangementId } from "../mobilise";
import type { Competency } from "../pbd";
import type { WeekId } from "../project";
import type { Enrichment, Lesson } from "../schema";
import type { Lang } from "./index";

type Block = Kit | ArrangementId;
/** What one choice adds to a lesson. `after…` finds the line it follows. */
export type Adds = {
  materials?: string[]; preparation?: string[]; safety?: string[];
  stages?: { id: Lesson["teachingSequence"][number]["id"]; afterTeacher?: RegExp; afterStudent?: RegExp; teacher?: string[]; students?: string[] }[];
  testSteps?: string[]; limits?: string[];
  worksheet?: Lesson["worksheet"]["sections"];
  assess?: Lesson["formativeAssessment"][number];
  extension?: string[];
};
type Item = { name: string; purpose: string; activity: string; instead: string | null };
type Words = {
  direct: Record<DirectKey, Item>;
  directNotes: Partial<Record<DirectKey, Partial<Record<"need" | "instead" | "skip", string[]>>>>;
  toGet: string; notUsed: string; owned: string; candidate: string; notAsked: string; toProgramme: string;
  kits: Record<Kit, { purpose: string; activity: string; limit: string; instead: string }>;
  notNeeded: string;
  lesson: Record<Block, Adds>;
  visit: Enrichment;
  changeDirect: string; changeEvidence: string;
  changes: Record<"lesson" | "project", Record<Block, string>>;
  manual: Record<Block, string>;
  evidence: Record<Block, { name: string; look: string; competency: Competency }>;
  expertise: Record<"building" | "energy" | "water" | "ecology" | "waste" | "general", { name: string; help: string[] }>;
};

export const ADAPT_TEXT: Record<Lang, Words> = {
  ms: {
    direct: {
      boxes: { name: "12 kotak kasut yang sama saiz", purpose: "Membina model kelas A dan B", activity: "Teroka", instead: "12 kotak kadbod terpakai yang seragam" },
      thermometers: { name: "12 termometer", purpose: "Mengukur suhu udara di dalam model", activity: "Ujian 1 dan 2", instead: "6 termometer bagi 3 kumpulan yang lebih besar" },
      window: { name: "Plastik lut sinar dan pita", purpose: "Tingkap model yang sama", activity: "Teroka", instead: null },
      tools: { name: "Jam randik, pembaris, gunting, kertas graf", purpose: "Selang masa dan ukuran yang tetap", activity: "Ujian 1 dan 2", instead: "Jam telefon guru, pembaris, gunting dan kertas petak" },
      card: { name: "Kad tebal", purpose: "Teduhan luar dan teduhan termometer", activity: "Kembang", instead: "Kadbod terpakai" },
      foil: { name: "Kerajang aluminium", purpose: "Menguji bumbung pemantul", activity: "Kembang", instead: "Kad putih sebagai bumbung berwarna cerah" },
      insulation: { name: "Surat khabar lama atau plastik gelembung", purpose: "Menguji penebat bumbung", activity: "Kembang", instead: "Kain terpakai yang kering" },
    },
    directNotes: {
      thermometers: { instead: ["Bentuk 3 kumpulan. Setiap kumpulan masih memerlukan model A dan model B, jadi 6 kotak mencukupi."] },
      foil: { instead: ["Pilihan bumbung pemantul diganti dengan bumbung kad putih. Namakan bahan sebenar dalam hipotesis."], skip: ["Pilihan bumbung pemantul tidak diuji. Tandakan “tiada bukti” dalam bahagian G."] },
      insulation: { skip: ["Pilihan penebat bumbung tidak diuji. Tandakan “tiada bukti” dalam bahagian G."] },
    },
    toGet: "(belum ada; dapatkan sebelum pelajaran)", notUsed: "(tidak digunakan)", owned: "(milik sekolah, tidak perlu dipinjam)",
    candidate: "Calon untuk dihubungi:", notAsked: "Belum dihubungi dan bukan rakan kongsi.", toProgramme: "Masukkan dapatan lawatan ke dalam pelan tindakan program:",
    kits: {
      camera: { purpose: "Banding suhu permukaan model A dan B.", activity: "Ujian 2", limit: "Mengukur suhu permukaan sahaja, bukan suhu udara atau penggunaan elektrik.", instead: "Teruskan dengan termometer. Perbandingan suhu udara sudah mencukupi." },
      loggers: { purpose: "Rekod perubahan suhu udara sepanjang masa.", activity: "Ujian 2", limit: "Bacaan yang lebih kerap tidak menjadikan ujian lebih adil.", instead: "Baca termometer setiap 2 minit, seperti rancangan asal." },
      anemometer: { purpose: "Ukur aliran udara di bilik sebenar.", activity: "Pengayaan", limit: "Pelajaran ini tidak menguji pengudaraan. Ia menjadi siasatan tambahan yang berasingan.", instead: "Perhatikan gerakan jalur kertas tisu di tingkap yang terbuka." },
    },
    notNeeded: "Tidak disyorkan: pelajaran ini tiada siasatan aliran udara.",
    lesson: {
      camera: {
        materials: ["1 kamera terma, dikongsi oleh semua kumpulan. Jika tiada, teruskan dengan termometer sahaja."],
        preparation: ["Cas dan cuba kamera terma. Tampal pita kertas kecil di tempat yang sama pada bumbung A dan B. Baca suhu pada pita, kerana kerajang berkilat memberi bacaan yang salah."],
        safety: ["Jangan halakan kamera terma ke arah matahari atau terus ke lampu haba."],
        stages: [
          { id: "elaborate", afterTeacher: /^Minit 8/, afterStudent: /^Ujian 2/, teacher: ["Selepas bacaan minit 12, bantu sekurang-kurangnya dua kumpulan dengan perubahan berbeza merakam bumbung A dan B dari jarak dan sudut yang sama."], students: ["Rakam suhu permukaan bumbung A dan B pada pita kertas. Banding dengan suhu udara di dalam kotak."] },
          { id: "evaluate", afterStudent: /^Bandingkan keputusan/, students: ["Terangkan mengapa permukaan yang panas tidak semestinya bermaksud udara di dalam sama panas."] },
        ],
        testSteps: ["Pada minit 12, rakam permukaan bumbung A dan B dengan kamera terma. Jangan buka atau alihkan kotak."],
        limits: ["Kamera terma mengukur suhu permukaan. Ia tidak mengukur suhu udara, penggunaan tenaga atau penjimatan elektrik."],
        worksheet: [{ heading: "Suhu permukaan (°C)", prompts: ["Tulis suhu pada pita kertas dan suhu udara pada minit 12. Mengapakah dua ukuran ini berbeza?"], responseLines: 2, space: { kind: "table", columns: ["Model", "Permukaan bumbung", "Udara di dalam"], rows: ["A (kawalan)", "B (dengan perubahan)"] } }],
        assess: { stageId: "elaborate", method: "Banding suhu permukaan dan suhu udara", lookFor: "Murid membezakan dua ukuran itu dan tidak mendakwa penjimatan elektrik." },
      },
      loggers: {
        materials: ["1 pencatat data suhu dengan dua saluran, untuk sepasang model A dan B. Jika tiada, baca termometer setiap 2 minit."],
        preparation: ["Tetapkan pencatat data supaya merekod setiap 30 saat. Pastikan dua penderia memberi bacaan hampir sama sebelum ujian."],
        stages: [
          { id: "elaborate", afterTeacher: /^Minit 8/, afterStudent: /^Ujian 2/, teacher: ["Letakkan penderia pada kedudukan yang sama dengan termometer bagi satu pasangan model. Kumpulan lain mengukur seperti biasa."], students: ["Banding graf pencatat data dengan graf bacaan setiap 2 minit. Cari satu corak yang tidak kelihatan dalam bacaan 2 minit."] },
          { id: "evaluate", afterStudent: /^Bandingkan keputusan/, students: ["Gunakan trend suhu, bukan satu bacaan sahaja, untuk menyokong cadangan."] },
        ],
        testSteps: ["Mulakan pencatat data pada minit 0, bersama dengan jam randik, dan hentikan selepas minit 12."],
        limits: ["Pencatat data memberi lebih banyak bacaan daripada ujian yang sama. Ia tidak membuktikan kesan pada kelas sebenar."],
        worksheet: [{ heading: "Trend suhu udara", prompts: ["Lakar bentuk graf pencatat data bagi A dan B. Bilakah suhu naik paling cepat? Adakah kadar kenaikan berubah?"], responseLines: 2, space: { kind: "graph" } }],
        assess: { stageId: "elaborate", method: "Tafsiran trend suhu", lookFor: "Murid menerangkan perubahan sepanjang masa dan menggunakannya sebagai bukti." },
      },
      anemometer: {
        materials: ["1 anemometer, untuk siasatan tambahan di bilik sebenar. Jika tiada, gunakan jalur kertas tisu."],
        extension: ["Siasatan tambahan: ukur kelajuan udara di tingkap terbuka dan di tengah bilik darjah, pada masa yang sama. Banding dengan rasa selesa murid. Jangan ubah ujian model A dan B."],
        assess: { stageId: "evaluate", method: "Siasatan aliran udara (pengayaan)", lookFor: "Murid membezakan aliran udara daripada suhu udara apabila membincangkan keselesaan." },
      },
      expertToSchool: {
        materials: ["Ringkasan satu halaman untuk pakar: soalan kelas, data Ujian 1 dan lakaran reka bentuk"],
        preparation: ["Sahkan tarikh pakar mengikut prosedur sekolah. Hantar soalan murid lebih awal, tanpa nama murid.", "Jika pakar tidak dapat hadir, kumpulan menyemak reka bentuk kumpulan lain dengan soalan yang sama."],
        stages: [
          { id: "explain", afterStudent: /^Terangkan laluan|^Semak semula/, students: ["Tulis satu soalan tentang reka bentuk anda untuk ditanya kepada pakar."] },
          { id: "elaborate", afterTeacher: /^Minit 30/, afterStudent: /^Bandingkan perbezaan/, teacher: ["Dalam minit 30–40 yang sama, pakar mendengar dapatan awal dan menyoal sebab saintifik, kos, keselesaan dan kekangan bangunan. Pakar tidak memberi jawapan akhir."], students: ["Bentangkan dapatan awal kepada pakar dan catat satu soalan yang mencabar penaakulan anda.", "Tambah baik reka bentuk selepas maklum balas, dan nyatakan sebabnya."] },
        ],
        worksheet: [{ heading: "Maklum balas pakar", prompts: ["Catat soalan pakar. Apakah yang anda ubah atau kekalkan, dan apakah buktinya?"], responseLines: 4 }],
        assess: { stageId: "elaborate", method: "Respons kepada maklum balas pakar", lookFor: "Murid mempertahankan atau memperbaiki cadangan dengan bukti, bukan sekadar menerima pandangan pakar." },
      },
      remote: {
        materials: ["Satu peranti dengan kamera dan pembesar suara, untuk sesi maya dengan pakar"],
        preparation: ["Uji sambungan dahulu. Hantar tiga soalan murid dan data tanpa nama kepada pakar sebelum sesi.", "Jika internet atau pakar tidak tersedia, gunakan jawapan bertulis pakar, atau minta kumpulan lain bertanya soalan yang sama."],
        stages: [
          { id: "explain", afterStudent: /^Terangkan laluan|^Semak semula/, students: ["Tulis satu soalan untuk pakar. Kelas memilih tiga soalan terbaik."] },
          { id: "elaborate", afterTeacher: /^Minit 30/, afterStudent: /^Bandingkan perbezaan/, teacher: ["Dalam minit 30–40 yang sama, jalankan sesi maya kira-kira 10 minit. Dua kumpulan menunjukkan data, dan pakar bertanya soalan."], students: ["Tunjukkan bukti awal kepada pakar dan catat maklum balasnya.", "Tambah baik reka bentuk selepas sesi, dan nyatakan sebabnya."] },
        ],
        worksheet: [{ heading: "Sesi maya dengan pakar", prompts: ["Soalan kami, jawapan pakar dan satu perkara yang kami perbaiki."], responseLines: 4 }],
        assess: { stageId: "elaborate", method: "Soalan dan penambahbaikan selepas sesi maya", lookFor: "Soalan berpunca daripada data murid, dan penambahbaikan disertakan sebab." },
      },
      schoolToExpert: {
        preparation: ["Lawatan ialah sesi pengayaan yang berasingan. Sahkan kebenaran, pengangkutan, kos dan penyeliaan mengikut peraturan lawatan sekolah."],
        stages: [{ id: "evaluate", afterTeacher: /^Minit 12/, afterStudent: /^Bentangkan/, teacher: ["Simpan soalan yang belum terjawab. Ia menjadi soalan untuk sesi lawatan."], students: ["Tulis satu perkara yang anda mahu lihat di bangunan sebenar."] }],
        worksheet: [{ heading: "Pemerhatian semasa lawatan", prompts: ["Rekod apa yang anda lihat, bukan apa yang anda jangka. Banding dengan data model anda."], responseLines: 2, space: { kind: "table", tall: true, columns: ["Ciri bangunan", "Apa yang saya perhatikan", "Sama atau berbeza daripada model kami"], rows: ["Teduhan", "Pengudaraan", "Bahan bumbung atau dinding", "Kos atau penjagaan"] } }],
        assess: { stageId: "evaluate", method: "Pemerhatian dan refleksi lawatan", lookFor: "Murid menghubungkan pemerhatian sebenar dengan bukti eksperimen dan menyatakan perbezaannya." },
      },
    },
    visit: {
      title: "Sesi pengayaan: lawatan ke bangunan lestari", time: "Masa tambahan dicadangkan: kira-kira 90 minit di tapak, tidak termasuk perjalanan. Pelajaran 120 minit tidak berubah.",
      before: ["Semak dapatan kelas dan pilih tiga soalan saintifik.", "Kenal pasti strategi penyejukan yang ingin diperhatikan: teduhan, pengudaraan, bahan."],
      during: ["Perhatikan ciri penyejukan pasif dan catat dalam lembaran pemerhatian.", "Banding kawasan teduh dengan kawasan terdedah.", "Tanya petugas, jika ada, tentang kekangan reka bentuk, kos dan penjagaan."],
      after: ["Banding pemerhatian dengan data model kelas.", "Tambah baik cadangan kelas dan nyatakan kos serta kekangannya.", "Tulis satu perkara yang mengubah pemikiran anda."],
      instead: "Jika lawatan tidak dapat dibuat, perhatikan dua tempat di sekolah, satu teduh dan satu terdedah, dengan lembaran yang sama.",
    },
    changeDirect: "{n} bahan asas dikemas kini dalam senarai bahan.", changeEvidence: "Panduan bukti PBD–ESD dikemas kini.",
    changes: {
      lesson: {
        camera: "Perbandingan suhu permukaan ditambah dalam Kembang, dengan jadual lembaran kerja.", loggers: "Rekod suhu sepanjang masa ditambah dalam Kembang, dengan graf lembaran kerja.", anemometer: "Siasatan aliran udara ditambah sebagai pengayaan. Ujian model tidak berubah.",
        expertToSchool: "Rundingan pakar dimasukkan dalam minit 30–40 fasa Kembang. Tempoh tidak berubah.", remote: "Sesi maya 10 minit dimasukkan dalam fasa Kembang, dengan aktiviti ganti.", schoolToExpert: "Lawatan ditambah sebagai sesi pengayaan berasingan, kira-kira 90 minit di tapak.",
      },
      project: {
        camera: "Kamera terma digunakan dalam Minggu 2 dan ujian semula Minggu 3.", loggers: "Pencatat data digunakan dalam Minggu 2 dan ujian semula Minggu 3.", anemometer: "Siasatan aliran udara ditambah dalam Minggu 3, berasingan daripada ujian model.",
        expertToSchool: "Rundingan pakar kira-kira 20 minit dimasukkan dalam Minggu 3.", remote: "Sesi maya kira-kira 20 minit dimasukkan dalam Minggu 3, dengan aktiviti ganti.", schoolToExpert: "Lawatan dimasukkan dalam Minggu 3, dengan persediaan dalam Minggu 2 dan refleksi selepasnya. Masa tambahan kira-kira 90 minit.",
      },
    },
    manual: {
      camera: "KitShare, kamera terma: letakkan dalam aktiviti yang membandingkan suhu permukaan. Tambah satu jadual suhu permukaan. Jangan samakan dengan suhu udara atau penggunaan tenaga.",
      loggers: "KitShare, pencatat data: letakkan dalam aktiviti yang mengukur perubahan suhu sepanjang masa. Tambah soalan tentang trend.",
      anemometer: "KitShare, anemometer: gunakan hanya jika murid menyiasat aliran udara. Tambah satu jadual kelajuan udara di dua tempat.",
      expertToSchool: "LocalConnect, pakar ke sekolah: letakkan 10 hingga 20 minit selepas murid mempunyai dapatan awal. Murid membentang, pakar bertanya, murid memperbaiki cadangan.",
      remote: "LocalConnect, kolaborasi maya: murid menyediakan tiga soalan dan bukti awal, kemudian memperbaiki kerja selepas sesi. Sediakan aktiviti ganti tanpa internet.",
      schoolToExpert: "LocalConnect, lawatan pendidikan: rancang sebagai sesi berasingan. Tambah soalan sebelum lawatan, lembaran pemerhatian semasa lawatan, dan perbandingan dengan bukti kelas selepasnya.",
    },
    evidence: {
      camera: { name: "Kamera terma", look: "Murid membezakan suhu permukaan daripada suhu udara dan menyatakan had ukuran itu.", competency: "critical-thinking" },
      loggers: { name: "Pencatat data", look: "Murid mentafsir trend suhu dan menggunakannya untuk menyokong kesimpulan.", competency: "critical-thinking" },
      anemometer: { name: "Anemometer", look: "Murid menghubungkan aliran udara dengan keselesaan tanpa mencampurkannya dengan ujian model.", competency: "systems-thinking" },
      expertToSchool: { name: "Pakar ke sekolah", look: "Murid mempertahankan atau memperbaiki cadangan selepas soalan pakar, dengan sebab.", competency: "integrated-problem-solving" },
      remote: { name: "Kolaborasi maya", look: "Murid bertanya daripada data sendiri dan menunjukkan apa yang diperbaiki.", competency: "integrated-problem-solving" },
      schoolToExpert: { name: "Lawatan pendidikan", look: "Murid membandingkan pemerhatian dengan bukti eksperimen, kemudian memperbaiki reka bentuk.", competency: "systems-thinking" },
    },
    expertise: {
      building: { name: "Pakar bangunan lestari atau jurutera perkhidmatan bangunan", help: ["Strategi penyejukan pasif", "Tafsiran bukti eksperimen", "Kekangan bangunan sebenar", "Kos dan kesan alam sekitar"] },
      energy: { name: "Pakar tenaga", help: ["Cara tenaga digunakan di sekolah", "Pilihan yang boleh diukur", "Kos dan kesan"] },
      water: { name: "Pakar pengurusan air", help: ["Punca pembaziran air", "Cara menguji penyelesaian", "Kos dan penjagaan"] },
      ecology: { name: "Ahli ekologi", help: ["Hidupan dan habitat setempat", "Kaedah pemerhatian", "Kesan perubahan kepada ekosistem"] },
      waste: { name: "Pakar pengurusan alam sekitar", help: ["Aliran sisa di sekolah", "Pilihan kurang, guna semula dan kitar semula", "Kos pengurusan"] },
      general: { name: "Pakar dalam bidang topik ini", help: ["Soalan tentang dapatan murid", "Kekangan dunia sebenar"] },
    },
  },
  en: {
    direct: {
      boxes: { name: "12 shoeboxes of the same size", purpose: "Build model classrooms A and B", activity: "Explore", instead: "12 used cardboard boxes of one size" },
      thermometers: { name: "12 thermometers", purpose: "Measure the air temperature in the model", activity: "Tests 1 and 2", instead: "6 thermometers for 3 larger groups" },
      window: { name: "Clear plastic and tape", purpose: "The same window on each model", activity: "Explore", instead: null },
      tools: { name: "Stopwatch, ruler, scissors, graph paper", purpose: "Steady intervals and equal sizes", activity: "Tests 1 and 2", instead: "The teacher's phone timer, ruler, scissors and squared paper" },
      card: { name: "Thick card", purpose: "Outside shade, and shade for the thermometer", activity: "Elaborate", instead: "Used cardboard" },
      foil: { name: "Aluminium foil", purpose: "Test a reflective roof", activity: "Elaborate", instead: "White card as a light-coloured roof" },
      insulation: { name: "Old newspaper or bubble wrap", purpose: "Test roof insulation", activity: "Elaborate", instead: "Dry used cloth" },
    },
    directNotes: {
      thermometers: { instead: ["Form 3 groups. Each group still needs model A and model B, so 6 boxes are enough."] },
      foil: { instead: ["The reflective roof becomes a white card roof. Name the real material in the hypothesis."], skip: ["The reflective roof is not tested. Mark it “no evidence” in part G."] },
      insulation: { skip: ["Roof insulation is not tested. Mark it “no evidence” in part G."] },
    },
    toGet: "(not yet available; get it before the lesson)", notUsed: "(not used)", owned: "(the school's own, no loan needed)",
    candidate: "A candidate to ask:", notAsked: "Not yet contacted, and not a partner.", toProgramme: "Add the findings of the visit to the programme's action plan:",
    kits: {
      camera: { purpose: "Compare the surface temperatures of models A and B.", activity: "Test 2", limit: "It measures surface temperature only, not air temperature or electricity use.", instead: "Go on with thermometers. Comparing air temperatures is enough." },
      loggers: { purpose: "Record how air temperature changes over time.", activity: "Test 2", limit: "More readings do not make a test fairer.", instead: "Read the thermometers every 2 minutes, as in the original plan." },
      anemometer: { purpose: "Measure airflow in a real room.", activity: "Extension", limit: "This lesson does not test ventilation. It becomes a separate extra investigation.", instead: "Watch how a strip of tissue paper moves at an open window." },
    },
    notNeeded: "Not recommended: this lesson has no airflow investigation.",
    // The two prepared lessons are written in Bahasa Melayu, so these are used only if an English edition is added.
    lesson: { camera: {}, loggers: {}, anemometer: {}, expertToSchool: {}, remote: {}, schoolToExpert: {} },
    visit: {
      title: "Enrichment session: a visit to a sustainable building", time: "Proposed extra time: about 90 minutes on site, not counting travel. The 120-minute lesson does not change.",
      before: ["Review the class's findings and choose three scientific questions.", "Decide which cooling strategies to look for: shade, ventilation, materials."],
      during: ["Observe passive cooling features and record them on the observation sheet.", "Compare a shaded area with an exposed one.", "Ask staff, if available, about design limits, cost and upkeep."],
      after: ["Compare the observations with data from the class's models.", "Improve the class's recommendation, with its cost and limits.", "Write one thing that changed your thinking."],
      instead: "If the visit cannot happen, observe two places at school, one shaded and one exposed, with the same sheet.",
    },
    changeDirect: "Basic items updated in the materials list: {n}.", changeEvidence: "PBD–ESD evidence guidance updated.",
    changes: {
      lesson: {
        camera: "A surface-temperature comparison is added to Elaborate, with a worksheet table.", loggers: "Temperature over time is added to Elaborate, with a worksheet graph.", anemometer: "An airflow investigation is added as an extension. The model test does not change.",
        expertToSchool: "An expert consultation goes into minutes 30–40 of Elaborate. The duration does not change.", remote: "A 10-minute online session goes into Elaborate, with a substitute activity.", schoolToExpert: "A visit is added as a separate enrichment session, about 90 minutes on site.",
      },
      project: {
        camera: "The thermal camera is used in Week 2 and in the Week 3 retest.", loggers: "The data logger is used in Week 2 and in the Week 3 retest.", anemometer: "An airflow investigation is added to Week 3, separate from the model test.",
        expertToSchool: "An expert consultation of about 20 minutes goes into Week 3.", remote: "An online session of about 20 minutes goes into Week 3, with a substitute activity.", schoolToExpert: "A visit goes into Week 3, with preparation in Week 2 and reflection afterwards. About 90 extra minutes.",
      },
    },
    manual: {
      camera: "KitShare, thermal camera: put it in an activity that compares surface temperatures. Add a surface-temperature table. Do not treat it as air temperature or energy use.",
      loggers: "KitShare, data logger: put it in an activity that measures temperature over time. Add a question about the trend.",
      anemometer: "KitShare, anemometer: use it only if students investigate airflow. Add a table of air speed in two places.",
      expertToSchool: "LocalConnect, expert to school: allow 10 to 20 minutes after students have first findings. Students present, the expert asks, students improve their recommendation.",
      remote: "LocalConnect, virtual collaboration: students prepare three questions and first evidence, then improve their work after the session. Keep a substitute activity that needs no internet.",
      schoolToExpert: "LocalConnect, educational visit: plan it as a separate session. Add questions before, an observation sheet during, and a comparison with class evidence after.",
    },
    evidence: {
      camera: { name: "Thermal camera", look: "The student tells surface temperature from air temperature and states the limit of the measurement.", competency: "critical-thinking" },
      loggers: { name: "Data logger", look: "The student interprets the temperature trend and uses it to support a conclusion.", competency: "critical-thinking" },
      anemometer: { name: "Anemometer", look: "The student links airflow with comfort without mixing it with the model test.", competency: "systems-thinking" },
      expertToSchool: { name: "Expert to school", look: "The student defends or improves the recommendation after the expert's questions, with a reason.", competency: "integrated-problem-solving" },
      remote: { name: "Virtual collaboration", look: "The student asks from their own data and shows what was improved.", competency: "integrated-problem-solving" },
      schoolToExpert: { name: "Educational visit", look: "The student compares observations with experimental evidence, then improves the design.", competency: "systems-thinking" },
    },
    expertise: {
      building: { name: "A sustainable building specialist or building services engineer", help: ["Passive cooling strategies", "Interpreting experimental evidence", "Limits of a real building", "Cost and environmental impact"] },
      energy: { name: "An energy specialist", help: ["How a school uses energy", "Options that can be measured", "Cost and impact"] },
      water: { name: "A water management specialist", help: ["Where water is wasted", "How to test a solution", "Cost and upkeep"] },
      ecology: { name: "An ecologist", help: ["Local living things and habitats", "Ways to observe", "How a change affects an ecosystem"] },
      waste: { name: "An environmental management specialist", help: ["How waste moves through a school", "Reduce, reuse and recycle options", "Cost of handling"] },
      general: { name: "A specialist in this topic", help: ["Questions about students' findings", "Real-world limits"] },
    },
  },
};

type WeekLines = Partial<Record<"teacher" | "students" | "equipment" | "connect" | "evidence", string[]>>;
/** What each choice adds to the four-week project. A borrowed kit is at school in weeks 2 and 3 only. */
export const PROJECT_ADDS: Record<Lang, Record<Block, Partial<Record<WeekId, WeekLines>>>> = {
  ms: {
    camera: {
      investigate: { teacher: ["Tampal pita kertas pada bumbung A dan B. Baca suhu pada pita, kerana permukaan berkilat memberi bacaan yang salah."], students: ["Merakam suhu permukaan A dan B selepas ujian, dan membandingkannya dengan suhu udara."], equipment: ["1 kamera terma, dikongsi. Jika tiada, gunakan termometer sahaja."], evidence: ["Penjelasan tentang beza suhu permukaan dengan suhu udara."] },
      innovate: { students: ["Merakam semula permukaan versi kedua dari jarak dan sudut yang sama."] },
      communicate: { students: ["Menyatakan dalam pembentangan bahawa imej terma tidak membuktikan penjimatan elektrik."] },
    },
    loggers: {
      investigate: { teacher: ["Letakkan dua penderia pada kedudukan yang sama dalam A dan B."], students: ["Merekod suhu udara setiap 30 saat dan mencari corak yang tidak kelihatan dalam bacaan 2 minit."], equipment: ["1 pencatat data dengan dua saluran. Jika tiada, baca setiap 2 minit."], evidence: ["Tafsiran trend suhu."] },
      innovate: { students: ["Membandingkan trend versi pertama dan versi kedua."] },
      communicate: { students: ["Menunjukkan graf trend sebagai bukti cadangan."] },
    },
    anemometer: { innovate: { students: ["Mengukur kelajuan udara di tingkap terbuka dan di tengah bilik darjah. Ujian model tidak diubah."], equipment: ["1 anemometer. Jika tiada, gunakan jalur kertas tisu."], evidence: ["Kaitan antara aliran udara dan keselesaan."] } },
    expertToSchool: {
      discover: { connect: ["Semak tarikh pakar untuk Minggu 3, mengikut prosedur sekolah."] },
      investigate: { students: ["Menulis satu soalan untuk pakar daripada data sendiri."] },
      innovate: { teacher: ["Kira-kira 20 minit: pakar menyoal sebab saintifik, kos, keselesaan dan kekangan bangunan. Jika pakar tidak hadir, kumpulan lain bertanya soalan yang sama."], students: ["Membentangkan reka bentuk awal kepada pakar dan mencatat soalannya.", "Memperbaiki cadangan selepas maklum balas, dengan sebab."], connect: ["Pakar bangunan lestari datang ke sekolah. Cadangan, belum disahkan."], evidence: ["Penambahbaikan yang disertakan sebab."] },
      communicate: { students: ["Menerangkan apa yang berubah selepas soalan pakar."] },
    },
    remote: {
      discover: { connect: ["Semak tarikh sesi maya untuk Minggu 3."] },
      investigate: { students: ["Menyediakan tiga soalan dan bukti awal untuk pakar."] },
      innovate: { teacher: ["Kira-kira 20 minit dalam talian. Jika internet atau pakar tidak tersedia, gunakan jawapan bertulis atau semakan antara kumpulan."], students: ["Menunjukkan bukti awal kepada pakar dan mencatat maklum balas.", "Membuat refleksi dan memperbaiki reka bentuk."], connect: ["Sesi maya dengan pakar bangunan lestari. Cadangan, belum disahkan."], evidence: ["Soalan daripada data sendiri, dan penambahbaikannya."] },
      communicate: { students: ["Menerangkan apa yang berubah selepas sesi maya."] },
    },
    schoolToExpert: {
      discover: { connect: ["Mulakan urusan kebenaran, pengangkutan dan penyeliaan untuk lawatan Minggu 3."] },
      investigate: { students: ["Sebelum lawatan: menyemak dapatan kumpulan dan menyediakan soalan saintifik.", "Sebelum lawatan: mengenal pasti strategi penyejukan untuk diperhatikan."] },
      innovate: { teacher: ["Lawatan memerlukan kira-kira 90 minit tambahan di tapak, tidak termasuk perjalanan. Tiada minggu ditambah.", "Jika lawatan tidak dapat dibuat, perhatikan satu tempat teduh dan satu tempat terdedah di sekolah."], students: ["Semasa lawatan: memerhati teduhan, pengudaraan dan bahan, serta mencatat dalam lembaran pemerhatian.", "Semasa lawatan: bertanya tentang kekangan reka bentuk kepada petugas, jika ada.", "Selepas lawatan: membandingkan pemerhatian dengan bukti eksperimen.", "Selepas lawatan: memperbaiki cadangan dan menimbang kos serta pelaksanaannya."], connect: ["Lawatan ke bangunan lestari yang berkaitan. Cadangan, belum disahkan."], evidence: ["Lembaran pemerhatian dan penambahbaikan reka bentuk."] },
      communicate: { students: ["Menerangkan apa yang dipelajari daripada lawatan dan kesannya kepada cadangan."], evidence: ["Refleksi yang menghubungkan lawatan dengan bukti."] },
    },
  },
  en: {
    camera: {
      investigate: { teacher: ["Put paper tape on roofs A and B. Read the temperature on the tape, because a shiny surface gives a wrong reading."], students: ["Record the surface temperature of A and B after the test, and compare it with the air temperature."], equipment: ["1 thermal camera, shared. If there is none, use thermometers only."], evidence: ["An explanation of how surface and air temperature differ."] },
      innovate: { students: ["Record the surface of the second version again, from the same distance and angle."] },
      communicate: { students: ["Say in the presentation that a thermal image does not prove electricity savings."] },
    },
    loggers: {
      investigate: { teacher: ["Place two sensors at the same position in A and B."], students: ["Record air temperature every 30 seconds and look for a pattern that 2-minute readings miss."], equipment: ["1 two-channel data logger. If there is none, read every 2 minutes."], evidence: ["Interpretation of the temperature trend."] },
      innovate: { students: ["Compare the trends of the first and second versions."] },
      communicate: { students: ["Show the trend graph as evidence for the recommendation."] },
    },
    anemometer: { innovate: { students: ["Measure air speed at an open window and in the middle of the classroom. The model test does not change."], equipment: ["1 anemometer. If there is none, use a strip of tissue paper."], evidence: ["The link between airflow and comfort."] } },
    expertToSchool: {
      discover: { connect: ["Check a date with the expert for Week 3, following school procedure."] },
      investigate: { students: ["Write one question for the expert from their own data."] },
      innovate: { teacher: ["About 20 minutes: the expert asks about scientific reasons, cost, comfort and building limits. If the expert cannot come, another group asks the same questions."], students: ["Present the first design to the expert and note the questions.", "Improve the recommendation after the feedback, with a reason."], connect: ["A sustainable building specialist comes to school. Proposed, not confirmed."], evidence: ["Improvements that come with a reason."] },
      communicate: { students: ["Explain what changed after the expert's questions."] },
    },
    remote: {
      discover: { connect: ["Check a date for the online session in Week 3."] },
      investigate: { students: ["Prepare three questions and first evidence for the expert."] },
      innovate: { teacher: ["About 20 minutes online. If the internet or the expert is not available, use a written answer or a review between groups."], students: ["Show first evidence to the expert and note the feedback.", "Reflect and improve the design."], connect: ["An online session with a sustainable building specialist. Proposed, not confirmed."], evidence: ["Questions from their own data, and the improvement made."] },
      communicate: { students: ["Explain what changed after the online session."] },
    },
    schoolToExpert: {
      discover: { connect: ["Start the permission, transport and supervision arrangements for the Week 3 visit."] },
      investigate: { students: ["Before the visit: review the group's findings and prepare scientific questions.", "Before the visit: decide which cooling strategies to look for."] },
      innovate: { teacher: ["The visit needs about 90 extra minutes on site, not counting travel. No week is added.", "If the visit cannot happen, observe one shaded and one exposed place at school."], students: ["During the visit: observe shade, ventilation and materials, and record them on the observation sheet.", "During the visit: ask staff, if available, about design limits.", "After the visit: compare the observations with experimental evidence.", "After the visit: improve the recommendation and weigh its cost and practicality."], connect: ["A visit to a relevant sustainable building. Proposed, not confirmed."], evidence: ["The observation sheet and the improved design."] },
      communicate: { students: ["Explain what the visit taught them and how it changed the recommendation."], evidence: ["A reflection that links the visit with the evidence."] },
    },
  },
};
