import type { Competency } from "../pbd";
import type { Lang } from "./index";

/** The one Specialist Investigation Activity Card (T18). Optional, a draft, not part of the core lesson. */
type Card = {
  kind: string;
  title: string;
  draft: string;
  questionTitle: string;
  question: string;
  parts: { title: string; items: string[] }[];
  picture: { title: string; stamp: string; alt: string; hot: string; cool: string; roof: string; foil: string; shade: string; notes: string[] };
  recordTitle: string;
  columns: string[];
  recordNote: string;
  answersTitle: string;
  answers: string[];
  esdTitle: string;
  esd: { competency: Competency; text: string }[];
  open: string;
};

export const DETECTIVES: Record<Lang, Card> = {
  ms: {
    kind: "Kad Aktiviti Siasatan Khusus · pilihan",
    title: "Detektif Terma: Menyiasat Corak Haba di Sekolah Kita",
    draft: "Draf GreenSTEM. Belum disemak oleh guru Sains atau pakar bangunan, dan belum dicuba. Perlu masa tambahan di luar pelajaran teras.",
    questionTitle: "Soalan utama",
    question: "Di manakah haba terkumpul pada bangunan sekolah kita, dan perubahan pasif manakah yang patut diuji dahulu?",
    parts: [
      { title: "Tujuan alat", items: ["Kamera terma menunjukkan corak suhu permukaan. Termometer biasa mengukur suhu udara berhampiran. Kedua-duanya diperlukan kerana permukaan panas tidak semestinya bermaksud udara panas.", "Tiada kamera? Guna termometer untuk udara di tempat yang sama dan bandingkan. Rubrik tetap sama, tetapi jawapannya terhad: termometer udara menunjukkan tempat mana yang lebih panas, bukan permukaan mana yang panas atau corak di atasnya. Murid perlu menyatakan had ini."] },
      { title: "Siasatan murid", items: ["Ramal: tandakan pada pelan ringkas tiga tempat yang anda jangka paling panas dan berikan sebab.", "Pilih empat permukaan: berlainan bahan, terkena matahari dan teduh.", "Tampal pita matt pada permukaan berkilat dan ukur pada pita itu.", "Ukur dari jarak dan arah yang sama. Rekod suhu permukaan dan suhu udara.", "Ulang pada waktu lain pada hari yang sama.", "Jelaskan corak menggunakan sinaran, konduksi atau perolakan.", "Pilih satu perubahan pasif. Uji pada model B dengan kawalan A dalam Cool School."] },
      { title: "Had saintifik", items: ["Imej terma ialah petunjuk, bukan bukti bahawa reka bentuk berkesan. Ujian terkawal masih diperlukan.", "Kerajang dan logam berkilat menunjukkan pantulan. Kamera membaca permukaan kaca, bukan apa yang ada di sebaliknya.", "Warna pada imej bergantung pada skala. Bandingkan nombor, bukan warna.", "Awan, angin dan waktu mengubah bacaan."] },
      { title: "Keselamatan dan privasi", items: ["Jangan rakam orang. Padam imej yang mengandungi orang.", "Jangan pandang matahari atau halakan kamera kepadanya.", "Jangan sentuh permukaan panas, memanjat atau bersandar pada tingkap.", "Hadkan masa di bawah matahari. Bawa air dan topi. Guru mengawasi sepanjang masa."] },
      { title: "Bukti pembelajaran yang dijangka", items: ["Ramalan bersebab dan jadual yang lengkap dengan unit.", "Penjelasan individu bagi satu corak, termasuk satu bacaan yang mungkin mengelirukan.", "Satu perubahan pasif yang dipilih berdasarkan data, dengan rancangan ujian terkawal."] },
    ],
    picture: {
      title: "Cara membaca imej terma",
      stamp: "Ilustrasi — bukan imej terma sebenar",
      alt: "Lukisan bilik darjah berwarna mengikut suhu permukaan. Bumbung berwarna paling panas, dinding teduh paling sejuk. Satu tampalan kerajang pada bumbung kelihatan sejuk walaupun ia mungkin panas.",
      hot: "lebih panas", cool: "lebih sejuk", roof: "1", foil: "2", shade: "3",
      notes: ["Bumbung terkena matahari: permukaan paling panas. Imej ini tidak memberitahu suhu udara di dalam.", "Kerajang berkilat: kelihatan sejuk kerana ia memantulkan langit. Jangan percaya bacaan ini; ukur pada pita matt.", "Dinding di bawah teduhan: lebih sejuk. Ini satu petunjuk, bukan bukti. Uji dengan model kawalan."],
    },
    recordTitle: "Rekod pemerhatian",
    columns: ["Tempat", "Bahan dan warna", "Matahari / teduh", "Masa", "Suhu permukaan (°C)", "Suhu udara (°C)"],
    recordNote: "Isi dengan ukuran sendiri. Jangan reka data. Jika tiada kamera, biarkan suhu permukaan kosong.",
    answersTitle: "Tulis secara sendiri",
    answers: ["Corak yang saya lihat dan sebab saintifiknya:", "Bacaan yang mungkin mengelirukan, dan mengapa:", "Perubahan yang akan saya uji dahulu, dan bukti saya:"],
    esdTitle: "Kompetensi kelestarian yang boleh dilihat",
    esd: [
      { competency: "critical-thinking", text: "Mengukur secara konsisten dan menyoal bacaan yang mengelirukan." },
      { competency: "systems-thinking", text: "Mengaitkan haba dengan bahan, waktu dan orang yang paling terkesan." },
      { competency: "integrated-problem-solving", text: "Memilih perubahan untuk diuji berdasarkan data." },
      { competency: "collaboration", text: "Berkongsi peranan, kemudian menulis penjelasan sendiri." },
    ],
    open: "Buka kad aktiviti",
  },
  en: {
    kind: "Specialist Investigation Activity Card · optional",
    title: "Thermal Detectives: Investigating Heat Patterns in Our School",
    draft: "GreenSTEM draft. Not reviewed by a Science teacher or building specialist, and not yet tried. It needs extra time beyond the core lesson.",
    questionTitle: "Driving question",
    question: "Where does heat build up on our school building, and which passive change should we test first?",
    parts: [
      { title: "What the equipment is for", items: ["A thermal camera shows patterns of surface temperature. An ordinary thermometer measures the air nearby. Both are needed, because a hot surface does not always mean hot air.", "No camera? Use thermometers for the air in the same places and compare. The rubric stays the same, but the answer is narrower: air thermometers show which places are warmer, not which surface is hot or the pattern across it. Students should state this limit."] },
      { title: "Student investigation", items: ["Predict: mark on a simple plan the three places you expect to be hottest, with reasons.", "Choose four surfaces: different materials, in sun and in shade.", "Stick matt tape on shiny surfaces and measure on the tape.", "Measure from the same distance and direction. Record surface and air temperature.", "Repeat at another time on the same day.", "Explain the pattern using radiation, conduction or convection.", "Choose one passive change. Test it on model B against control A in Cool School."] },
      { title: "Scientific limits", items: ["A thermal image is a clue, not proof that a design works. The controlled test is still needed.", "Foil and shiny metal show reflections. The camera reads the surface of glass, not what is behind it.", "The colours depend on the scale. Compare numbers, not colours.", "Cloud, wind and time of day change the readings."] },
      { title: "Safety and privacy", items: ["Do not record people. Delete any image with a person in it.", "Do not look at the sun or point the camera at it.", "Do not touch hot surfaces, climb, or lean on windows.", "Limit time in the sun. Bring water and a hat. The teacher supervises throughout."] },
      { title: "Learning evidence to expect", items: ["A prediction with reasons, and a complete table with units.", "Each student's own explanation of one pattern, including one reading that may mislead.", "One passive change chosen from the data, with a plan for a controlled test."] },
    ],
    picture: {
      title: "How to read a thermal image",
      stamp: "Illustration — not a real thermal image",
      alt: "Drawing of a classroom coloured by surface temperature. The roof has the hottest colour and the shaded wall the coolest. A patch of foil on the roof looks cool although it may be hot.",
      hot: "hotter", cool: "cooler", roof: "1", foil: "2", shade: "3",
      notes: ["Roof in the sun: the hottest surface. The image does not tell you the air temperature inside.", "Shiny foil: looks cool because it reflects the sky. Do not trust this reading; measure on matt tape.", "Wall under shade: cooler. This is a clue, not proof. Test it against the control model."],
    },
    recordTitle: "Observation record",
    columns: ["Place", "Material and colour", "Sun / shade", "Time", "Surface temperature (°C)", "Air temperature (°C)"],
    recordNote: "Fill in your own measurements. Never invent data. Without a camera, leave surface temperature blank.",
    answersTitle: "Write on your own",
    answers: ["The pattern I see and its scientific reason:", "A reading that may mislead, and why:", "The change I would test first, and my evidence:"],
    esdTitle: "Sustainability competencies you may see",
    esd: [
      { competency: "critical-thinking", text: "Measures consistently and questions misleading readings." },
      { competency: "systems-thinking", text: "Links heat with materials, time of day and the people most affected." },
      { competency: "integrated-problem-solving", text: "Chooses a change to test from the data." },
      { competency: "collaboration", text: "Shares roles, then writes an individual explanation." },
    ],
    open: "Open the activity card",
  },
};
