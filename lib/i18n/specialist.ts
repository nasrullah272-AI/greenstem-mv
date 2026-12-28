import type { STORY } from "../mobilise";
import type { Instrument, Profile, Theme } from "../specialist";
import type { Lang } from "./index";

/** Wording for specialist equipment, the kit catalogue and international influences (T17r). */
type Words = {
  story: { title: string; steps: Record<(typeof STORY)[number], string>; needNone: string; equipmentNone: string; equipmentCheck: string; owned: string; expertNone: string; investigate: string; design: string; assess: string };
  kit: {
    eyebrow: string;
    title: string;
    intro: string;
    core: string;
    photos: string;
    pick: string;
    choose: string;
    level: string;
    instruments: Record<Instrument, { name: string; question: string; enables: string; limit: string }>;
    enables: string;
    limit: string;
    owned: { question: string; yes: string; no: string; unknown: string };
    status: { yes: string; no: string; unknown: string };
    time: string;
  };
  factors: { title: string; use: Record<Profile["use"], string>; cost: Record<Profile["cost"], string>; portable: { yes: string; no: string }; upkeep: Record<Profile["upkeep"], string>; safety: Record<Profile["safety"], string>; note: string };
  routes: { title: string; intro: string; rows: [string, string, string][]; note: string };
  catalogue: { title: string; intro: string; active: string; concept: string; labels: { instruments: string; uses: string; themes: string; why: string }; drawing: string; themes: Record<Theme, { name: string; instruments: string; uses: string; themes: string; why: string }> };
  influences: { title: string; intro: string; lesson: string; caution: string };
  shortage: { button: string; note: string };
};

const ms: Words = {
  story: {
    title: "Cerita kelas ini",
    steps: { need: "Keperluan kelas", equipment: "Akses alat khusus", expert: "Penglibatan pakar", investigate: "Siasatan saintifik", design: "Reka bentuk murid", assess: "Pentaksiran kompetensi" },
    needNone: "Laluan asas. Tiada soalan tambahan dipilih.",
    equipmentNone: "Alatan sekolah mencukupi.",
    equipmentCheck: "Semak dahulu: {items}",
    owned: "Ada di sekolah: {items}",
    expertNone: "Pilih satu peluang LocalConnect di bawah.",
    investigate: "Uji model secara adil, kemudian kumpul data tambahan untuk soalan yang dipilih.",
    design: "Baiki satu perubahan pasif berdasarkan data sendiri.",
    assess: "PBD: lihat jawapan setiap murid, bukan kumpulan sahaja.",
  },
  kit: {
    eyebrow: "Kit KitShare yang dicadangkan",
    title: "Kit Siasatan Bangunan Pintar & Terma",
    intro: "Pelajaran teras hanya memerlukan alatan asas. Alat ini membuka soalan yang tidak dapat dijawab oleh termometer biasa. Pilih soalan dahulu; alat mengikut kemudian.",
    core: "Laluan asas kekal lengkap tanpa kit ini, dan ia tidak menjejaskan pentaksiran murid.",
    photos: "Gambar alat ialah ilustrasi janaan AI. Ia bukan spesifikasi pembekal atau stok sebenar.",
    pick: "Apakah yang ingin disiasat oleh kelas ini?",
    choose: "Siasat soalan ini",
    level: "Tahap",
    instruments: {
      camera: { name: "Kamera pengimejan terma", question: "Di manakah permukaan bangunan menjadi paling panas?", enables: "Corak suhu permukaan pada bumbung, dinding dan tingkap, dilihat serentak.", limit: "Ia mengukur permukaan, bukan udara. Kerajang berkilat dan kaca memberi bacaan yang mengelirukan. Jangan rakam orang." },
      loggers: { name: "Pencatat data suhu berbilang saluran", question: "Bagaimanakah suhu berubah di beberapa tempat pada masa yang sama?", enables: "Graf suhu melawan masa bagi beberapa titik, untuk membandingkan kadar pemanasan.", limit: "Bandingkan semua saluran pada suhu yang sama sebelum digunakan." },
      sensors: { name: "Sensor digital suhu dan kelembapan", question: "Mengapakah dua bilik yang sama suhunya terasa berbeza?", enables: "Hubungan antara suhu, kelembapan dan keselesaan.", limit: "Keselesaan juga bergantung pada aliran udara, pakaian dan aktiviti." },
      anemometer: { name: "Anemometer", question: "Bukaan manakah yang benar-benar mengalirkan udara?", enables: "Kelajuan udara di tingkap dan pintu, untuk siasatan pengudaraan.", limit: "Udara yang sangat perlahan mungkin di bawah had bacaan alat." },
      lightMeter: { name: "Meter keamatan cahaya", question: "Berapa banyak cahaya siang hilang apabila teduhan ditambah?", enables: "Pertukaran antara teduhan yang mengurangkan haba dan cahaya untuk membaca.", limit: "Ukur di tempat dan masa yang sama; awan mengubah bacaan." },
    },
    enables: "Membolehkan",
    limit: "Had",
    owned: { question: "Adakah sekolah mempunyai {item} yang berfungsi?", yes: "Ada", no: "Tiada", unknown: "Belum disemak" },
    status: { yes: "Ada di sekolah: guna dahulu", no: "Tiada di sekolah", unknown: "Semak di sekolah dahulu" },
    time: "Perlukan masa tambahan di luar dua pelajaran teras. Tempohnya belum diuji. Cadangan: setiap kumpulan memegang satu soalan, kemudian berkongsi data.",
  },
  factors: {
    title: "Mengapa laluan ini",
    use: { often: "Kerap digunakan", occasional: "Sekali-sekala digunakan" },
    cost: { lower: "Kos lebih rendah", higher: "Kos lebih tinggi" },
    portable: { yes: "Mudah alih", no: "Tidak boleh dipindahkan" },
    upkeep: { simple: "Jagaan mudah", calibrate: "Perlu ditentukur" },
    safety: { ordinary: "Peraturan makmal biasa", briefing: "Perlu taklimat" },
    note: "Penilaian pembina, bukan harga atau data penggunaan sebenar.",
  },
  routes: {
    title: "Empat laluan akses",
    intro: "Soalan pertama sentiasa sama: adakah sekolah sudah memilikinya, dan adakah ia berfungsi?",
    rows: [
      ["Aset sedia ada", "Alatan yang sudah ada dan berfungsi", "Termometer, radas makmal, meter cahaya sekolah"],
      ["KitDirect", "Barang penting, mampu milik dan kerap digunakan", "Termometer tambahan, jam randik"],
      ["KitShare", "Alat khusus mudah alih yang sekali-sekala digunakan", "Kamera terma, pencatat data"],
      ["LocalConnect", "Kemudahan dan kepakaran yang tidak praktikal untuk dipinjamkan", "Sistem pemantauan tenaga sebuah bangunan"],
    ],
    note: "Dinilai mengikut nilai pendidikan, kekerapan guna, kos, mudah alih, penyelenggaraan dan keselamatan. Perkongsian tidak semestinya lebih murah: penghantaran, tentukuran, storan dan kakitangan juga berkos.",
  },
  catalogue: {
    title: "Katalog alat khusus yang dicadangkan",
    intro: "Enam tema untuk akses bersama. Ini konfigurasi cadangan, bukan inventori sebenar atau senarai perolehan yang diluluskan.",
    active: "Permintaan interaktif dalam demonstrasi ini",
    concept: "Konsep sahaja",
    labels: { instruments: "Alat yang dicadangkan", uses: "Kegunaan pendidikan", themes: "Tema kelestarian", why: "Mengapa dikongsi" },
    drawing: "Lukisan asal GreenSTEM.",
    themes: {
      building: { name: "Bangunan Pintar & Siasatan Terma", instruments: "Kamera terma, pencatat data suhu, sensor suhu dan kelembapan, anemometer, meter cahaya", uses: "Pemindahan haba, pengudaraan dan reka bentuk pasif", themes: "Tenaga, bandar lestari, tindakan iklim", why: "Alat bernilai tinggi yang digunakan untuk beberapa topik sahaja setahun" },
      water: { name: "Siasatan Kualiti Air", instruments: "Meter pH dan kekonduksian, meter kekeruhan, sensor oksigen terlarut", uses: "Membandingkan sampel air dan kesan aktiviti manusia", themes: "Air bersih, hidupan air", why: "Sensor perlu ditentukur dan disimpan dengan betul supaya data boleh dipercayai" },
      renewable: { name: "Kejuruteraan Tenaga Boleh Diperbaharui", instruments: "Panel suria kecil, turbin angin model, meter kuasa, beban boleh ubah", uses: "Penukaran tenaga, kecekapan dan reka bentuk berulang", themes: "Tenaga bersih, inovasi", why: "Set lengkap diperlukan serentak oleh satu kelas, tetapi untuk tempoh yang singkat" },
      monitoring: { name: "Pemantauan Alam Sekitar", instruments: "Sensor zarah halus, meter bunyi, stesen cuaca mudah alih", uses: "Corak data mengikut tempat dan masa di sekitar sekolah", themes: "Kesihatan, bandar lestari, iklim", why: "Lebih bernilai apabila beberapa sekolah mengukur dengan cara yang sama" },
      biodiversity: { name: "Biodiversiti & Mikroskopi Digital", instruments: "Mikroskop digital, kamera perangkap, kuadrat dan panduan pengecaman", uses: "Pengelasan, pensampelan dan struktur hidupan", themes: "Hidupan darat, pemuliharaan", why: "Kerja lapangan bermusim; satu set boleh bergerak antara sekolah" },
      agriculture: { name: "Pertanian Pintar & IoT", instruments: "Sensor lembapan tanah, pengawal mikro, pam kecil, sensor cahaya", uses: "Sistem kawalan, pertumbuhan tumbuhan dan penggunaan air", themes: "Keterjaminan makanan, penggunaan bertanggungjawab", why: "Memerlukan sokongan teknikal yang sukar disediakan oleh setiap sekolah" },
    },
  },
  influences: { title: "Pengaruh antarabangsa", intro: "Program ini mengilhamkan reka bentuk. Tiada satu pun rakan GreenSTEM, dan tiada yang dihubungi. Model mereka tidak disalin terus.", lesson: "Yang kita pelajari", caution: "Beza penting" },
  shortage: { button: "Contoh kedua: termometer tidak cukup", note: "Contoh kedua ialah kes sampingan yang menunjukkan pengoptimuman alatan. Ia tidak menggambarkan sekolah di Malaysia." },
};

const en: Words = {
  story: {
    title: "This class's story",
    steps: { need: "Classroom need", equipment: "Specialist equipment access", expert: "Expert engagement", investigate: "Scientific investigation", design: "Student design", assess: "Competency assessment" },
    needNone: "The basic pathway. No extra question chosen.",
    equipmentNone: "The school's own equipment is enough.",
    equipmentCheck: "Check first: {items}",
    owned: "At the school: {items}",
    expertNone: "Choose a LocalConnect opportunity below.",
    investigate: "Test the models fairly, then collect extra data for the chosen questions.",
    design: "Improve one passive change using their own data.",
    assess: "PBD: look at each student's answer, not only the group's.",
  },
  kit: {
    eyebrow: "Proposed KitShare kit",
    title: "Smart Building & Thermal Investigation Kit",
    intro: "The core lesson needs only basic equipment. These instruments open questions that an ordinary thermometer cannot answer. Choose the question first; the instrument follows.",
    core: "The basic pathway is complete without this kit, and students' assessment does not depend on it.",
    photos: "Pictures of instruments are AI-generated illustrations. They are not supplier specifications or real stock.",
    pick: "What does this class want to investigate?",
    choose: "Investigate this",
    level: "Level",
    instruments: {
      camera: { name: "Thermal imaging camera", question: "Where do the building's surfaces get hottest?", enables: "Surface-temperature patterns on roofs, walls and windows, seen at once.", limit: "It measures surfaces, not air. Shiny foil and glass give misleading readings. Do not film people." },
      loggers: { name: "Multichannel temperature data logger", question: "How does temperature change in several places at the same time?", enables: "Temperature-time graphs for several points, to compare how fast each warms.", limit: "Compare all channels at the same temperature before use." },
      sensors: { name: "Digital temperature and humidity sensors", question: "Why do two rooms at the same temperature feel different?", enables: "How temperature and humidity together relate to comfort.", limit: "Comfort also depends on air movement, clothing and activity." },
      anemometer: { name: "Anemometer", question: "Which openings really move air?", enables: "Air speed at windows and doors, for ventilation investigations.", limit: "Very slow air may be below what the instrument can read." },
      lightMeter: { name: "Light intensity meter", question: "How much daylight is lost when shade is added?", enables: "The trade-off between shade that reduces heat and light for reading.", limit: "Measure at the same place and time; clouds change the reading." },
    },
    enables: "Makes possible",
    limit: "Limit",
    owned: { question: "Does the school have a working {item}?", yes: "Yes", no: "No", unknown: "Not checked" },
    status: { yes: "At the school: use it first", no: "Not at the school", unknown: "Check at school first" },
    time: "This needs extra time beyond the two core lessons. How much has not been tested. Suggested: each group takes one question, then shares its data.",
  },
  factors: {
    title: "Why this route",
    use: { often: "Used often", occasional: "Used now and then" },
    cost: { lower: "Lower cost", higher: "Higher cost" },
    portable: { yes: "Portable", no: "Cannot be moved" },
    upkeep: { simple: "Simple care", calibrate: "Needs calibration" },
    safety: { ordinary: "Ordinary laboratory rules", briefing: "Needs a briefing" },
    note: "The builder's judgement, not prices or real usage data.",
  },
  routes: {
    title: "Four routes to access",
    intro: "The first question is always the same: does the school already have it, and does it work?",
    rows: [
      ["Existing assets", "Equipment the school has, in working order", "Thermometers, laboratory apparatus, the school's light meter"],
      ["KitDirect", "Essential, affordable items used often", "Extra thermometers, stopwatches"],
      ["KitShare", "Portable specialist instruments used now and then", "Thermal camera, data logger"],
      ["LocalConnect", "Facilities and expertise that are impractical to lend", "A building's energy-monitoring system"],
    ],
    note: "Judged by educational value, how often it is used, cost, portability, maintenance and safety. Sharing is not always cheaper: delivery, calibration, storage and staff cost money too.",
  },
  catalogue: {
    title: "Proposed specialist equipment catalogue",
    intro: "Six themes for shared access. These are proposed configurations, not real inventories or approved procurement lists.",
    active: "Interactive request in this demonstration",
    concept: "Concept only",
    labels: { instruments: "Candidate instruments", uses: "Educational use", themes: "Sustainability themes", why: "Why share" },
    drawing: "Original GreenSTEM drawings.",
    themes: {
      building: { name: "Smart Building & Thermal Investigation", instruments: "Thermal camera, temperature data logger, temperature and humidity sensors, anemometer, light meter", uses: "Heat transfer, ventilation and passive design", themes: "Energy, sustainable cities, climate action", why: "Costly instruments used for only a few topics a year" },
      water: { name: "Water Quality Investigation", instruments: "pH and conductivity meters, turbidity meter, dissolved oxygen sensor", uses: "Comparing water samples and the effects of human activity", themes: "Clean water, aquatic life", why: "Sensors need calibration and careful storage for the data to be trusted" },
      renewable: { name: "Renewable Energy Engineering", instruments: "Small solar panels, model wind turbines, power meters, variable loads", uses: "Energy conversion, efficiency and repeated design", themes: "Clean energy, innovation", why: "A class needs a full set at once, but only for a short time" },
      monitoring: { name: "Environmental Monitoring", instruments: "Fine-particle sensor, sound level meter, portable weather station", uses: "Patterns in data across places and times around the school", themes: "Health, sustainable cities, climate", why: "Worth more when several schools measure in the same way" },
      biodiversity: { name: "Biodiversity & Digital Microscopy", instruments: "Digital microscopes, camera traps, quadrats and identification guides", uses: "Classification, sampling and the structure of living things", themes: "Life on land, conservation", why: "Fieldwork is seasonal; one set can move between schools" },
      agriculture: { name: "Smart Agriculture & IoT", instruments: "Soil moisture sensors, microcontrollers, small pumps, light sensors", uses: "Control systems, plant growth and water use", themes: "Food security, responsible consumption", why: "Needs technical support that is hard for every school to provide" },
    },
  },
  influences: { title: "International influences", intro: "These programmes inspired the design. None is a GreenSTEM partner and none has been contacted. Their models are not copied directly.", lesson: "What we learn", caution: "An important difference" },
  shortage: { button: "Second example: not enough thermometers", note: "The second example is an edge case that shows how equipment can be optimised. It does not describe Malaysian schools." },
};

export const SPECIALIST_TEXT: Record<Lang, Words> = { ms, en };
