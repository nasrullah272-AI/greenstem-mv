import type { Direction, Domain, Evidence, Occasion, State } from "../gsca";
import type { Measure } from "../measures";
import type { Lang } from "./index";

/** Wording for GSCA and the Thermal Detectives card (T18), kept in one place for proofreading. */
type Words = {
  title: string;
  intro: string;
  label: string;
  synthetic: string;
  status: string;
  jump: { summary: string; student: string; tasks: string; measures: string };
  start: { title: string; text: string; load: string };
  context: { title: string; lesson: string; lessonName: string; pathway: string; equipment: string; partner: string; none: string; basic: string; fair: string; change: string };
  domains: Record<Domain, { name: string; short: string; task: string; levels: [string, string, string, string, string] }>;
  evidence: Record<Evidence, string>;
  occasions: Record<Occasion, string>;
  states: Record<State, string>;
  directions: Record<Direction, string>;
  summary: { title: string; matched: string; mean: string; change: string; points: string; counts: string; completeness: string; completenessText: string; domains: string; outOf: string; caution: string; same: string; none: string };
  table: { title: string; hint: string; student: string; group: string; incomplete: string; open: string; reset: string };
  student: { title: string; occasion: string; total: string; noTotal: string; missing: string; score: string; notAssessed: string; evidence: string; needEvidence: string; profile: string; zero: string; changeText: string; noChange: string };
  rules: { title: string; items: string[] };
  tasks: { title: string; intro: string; settings: Record<Occasion, { name: string; text: string }>; prompts: string; data: string; head: [string, string, string]; same: string };
  pathways: { title: string; intro: string; head: [string, string, string]; rows: [string, string, string][] };
  measures: { title: string; intro: string; head: [string, string, string]; notMeasured: string; items: Record<Measure, { name: string; how: string }>; known: { equipment: string; equipmentNone: string; partner: string; partnerNone: string; criterion: string }; criterion: string; claim: string };
};

const ms: Words = {
  title: "GSCA: menaksir kecekapan setiap murid",
  intro: "Apakah yang boleh ditunjukkan oleh setiap murid sebelum dan selepas Cool School, dan apakah buktinya?",
  label: "SINTETIK",
  synthetic: "Semua murid dan skor di sini ialah rekaan. Jangan masukkan nama atau markah murid sebenar. Tiada apa-apa disimpan atau dihantar.",
  status: "GSCA (GreenSTEM Sustainability Competency Assessment) ialah rangka cadangan yang belum disahkan. Ia melengkapkan pentaksiran sedia ada. Ia bukan instrumen rasmi KPM, bukan standard kebangsaan dan tidak menggantikan PBD.",
  jump: { summary: "Ringkasan kelas", student: "Seorang murid", tasks: "Tugasan setara", measures: "Ukuran pelaksanaan" },
  start: { title: "Mulakan dengan pelajaran", text: "Pentaksiran ini berkait dengan Cool School. Ia menggunakan pilihan daripada peringkat terdahulu, supaya anda tidak ditanya dua kali.", load: "Muat rekod rekaan" },
  context: {
    title: "Daripada perjalanan kelas ini", lesson: "Pelajaran", lessonName: "Cool School, Zero Energy", pathway: "Laluan", equipment: "Alat khusus", partner: "LocalConnect", none: "Tiada dipilih", basic: "Laluan asas, tanpa alat khusus",
    fair: "Alat tidak memberi markah. Rubrik menilai pemikiran dan bukti murid, sama ada mereka menggunakan termometer biasa atau kamera terma.", change: "Ubah",
  },
  domains: {
    knowledge: { name: "Pengetahuan dan kefahaman saintifik", short: "Pengetahuan", task: "Jelaskan bagaimana haba masuk ke dalam model.", levels: [
      "Mencuba, tetapi penjelasan tidak menamakan sebarang cara haba berpindah, atau bercanggah dengannya.",
      "Menamakan satu cara haba berpindah tanpa mengaitkannya dengan model.",
      "Mengaitkan satu cara haba berpindah dengan bahagian model yang betul.",
      "Menjelaskan dua cara haba berpindah dan bagaimana reka bentuk mengubah salah satunya.",
      "Menjelaskan cara haba berpindah yang berkaitan, menggunakannya untuk menerangkan keputusan, dan menyatakan apa yang tidak dapat ditunjukkan oleh model." ] },
    reasoning: { name: "Penaakulan saintifik dan pemikiran sistem", short: "Penaakulan", task: "Rancang ujian yang adil dan tafsirkan data.", levels: [
      "Mencuba, tetapi rancangan mengubah beberapa perkara serentak dan kesimpulan tidak merujuk data.",
      "Menamakan apa yang diubah atau diukur, tetapi kawalan tidak jelas.",
      "Merancang ujian dengan kawalan dan menghuraikan corak dalam data.",
      "Mengekalkan pemboleh ubah yang penting, membandingkan kenaikan suhu, dan menyoal bacaan yang ganjil.",
      "Semua di atas, serta mengaitkan reka bentuk, bangunan dan cuaca sebagai satu sistem, dan mencadangkan cara mengurangkan ketidakpastian." ] },
    values: { name: "Nilai kelestarian dan pertimbangan etika", short: "Nilai", task: "Timbang siapa yang mendapat manfaat dan siapa yang menanggung kos.", levels: [
      "Mencuba, tetapi hanya menyatakan pilihan peribadi tanpa menyebut kesan kepada orang lain atau alam sekitar.",
      "Menyebut satu kesan kepada orang lain atau alam sekitar.",
      "Membandingkan satu kebaikan dan satu keburukan bagi pilihan yang dibuat.",
      "Menimbang kesan alam sekitar, kos dan keselesaan, dan menamakan siapa yang terkesan.",
      "Semua di atas, serta mewajarkan pertukaran yang diterima dan mempertimbangkan pandangan yang berbeza." ] },
    decision: { name: "Keputusan dan tindakan berasaskan bukti", short: "Keputusan", task: "Cadangkan satu perubahan kepada sekolah.", levels: [
      "Membuat cadangan yang tidak berkait dengan data, atau bercanggah dengannya.",
      "Membuat cadangan dan menyebut data secara umum.",
      "Menyokong cadangan dengan sekurang-kurangnya satu keputusan daripada ujian.",
      "Menggunakan perbandingan dengan kawalan, dan menyatakan satu had cadangan.",
      "Semua di atas, serta menyatakan bukti yang akan mengubah fikiran mereka dan langkah ujian seterusnya di bilik darjah sebenar." ] },
    collaboration: { name: "Kerjasama dan komunikasi", short: "Kerjasama", task: "Sumbang kepada kumpulan dan terangkan secara sendiri.", levels: [
      "Hadir, tetapi guru tidak melihat sumbangan kepada tugas apabila diberi peluang.",
      "Menyumbang apabila diminta; penerangan sukar diikuti.",
      "Menjalankan peranan yang diberi dan menerangkan sebahagian kerja dengan jelas.",
      "Menyumbang idea, memberi respons kepada idea rakan, dan menerangkan kerja dengan istilah yang betul.",
      "Semua di atas, serta membantu kumpulan menyelesaikan perbezaan menggunakan bukti dan menyesuaikan penerangan untuk pendengar." ] },
  },
  evidence: { hypothesis: "Hipotesis", explanation: "Penjelasan saintifik", design: "Reka bentuk eksperimen", observations: "Pemerhatian yang direkodkan", interpretation: "Tafsiran data", tradeoffs: "Pertukaran kelestarian", evaluation: "Penilaian reka bentuk", recommendation: "Cadangan berasaskan bukti", contribution: "Sumbangan individu", communication: "Penerangan secara individu" },
  occasions: { pre: "Sebelum", post: "Selepas" },
  states: { assessed: "Ditaksir", noEvidence: "Skor tanpa bukti", missing: "Belum ditaksir" },
  directions: { improved: "Meningkat", same: "Tiada perubahan", declined: "Menurun", incomplete: "Tidak lengkap" },
  summary: {
    title: "Ringkasan kelas", matched: "{n} daripada {total} murid mempunyai rekod lengkap sebelum dan selepas. Purata menggunakan mereka sahaja.", mean: "Purata", change: "Purata perubahan", points: "mata peratusan", counts: "Bilangan murid",
    completeness: "Kelengkapan", completenessText: "{done} daripada {all} pentaksiran domain mempunyai skor dan bukti.", domains: "Purata mengikut domain", outOf: "daripada 4",
    caution: "Data rekaan, kumpulan kecil. Ia menunjukkan cara mengira, bukan kesan GreenSTEM. Tanpa kumpulan perbandingan, perubahan sebenar pun tidak membuktikan puncanya.",
    same: "Semak semula Kumpulan {groups}: setiap ahli mempunyai lima skor yang sama. Adakah setiap murid ditaksir secara individu?", none: "Tiada rekod lengkap yang sepadan, jadi tiada purata ditunjukkan.",
  },
  table: { title: "Murid", hint: "Pilih seorang murid untuk melihat dan mengubah pentaksirannya.", student: "Murid", group: "Kumpulan", incomplete: "tiada jumlah", open: "Lihat", reset: "Set semula rekod rekaan" },
  student: {
    title: "Murid {id}", occasion: "Pentaksiran", total: "{total} / 20 = {percent}%", noTotal: "Tiada jumlah", missing: "Belum lengkap: {domains}.", score: "Skor", notAssessed: "Belum ditaksir", evidence: "Bukti yang dilihat",
    needEvidence: "Skor memerlukan sekurang-kurangnya satu bukti sebelum ia dikira.", profile: "Profil kecekapan", zero: "0 bermaksud guru melihat prestasi yang sepadan dengan huraian tahap 0. Jika murid tidak hadir atau bukti tiada, pilih Belum ditaksir.",
    changeText: "Perubahan: {change} mata peratusan", noChange: "Perubahan tidak dikira kerana satu pentaksiran belum lengkap.",
  },
  rules: { title: "Untuk pentaksiran yang adil", items: ["Taksir setiap murid, walaupun mereka bekerja dalam kumpulan. Minta setiap murid menulis penjelasan dan cadangan sendiri.", "Gunakan tugasan setara, rubrik yang sama dan, jika boleh, penilai yang sama sebelum dan selepas.", "Dua guru patut menilai beberapa sampel secara berasingan dan membandingkan skor.", "Beri murid cara lain untuk menunjukkan kefahaman, contohnya lisan atau lakaran. Sokongan tidak mengurangkan skor.", "Jangan guna GSCA untuk gred, penempatan murid atau penilaian guru."] },
  tasks: {
    title: "Tugasan sebelum dan selepas yang setara", intro: "Lima arahan yang sama, latar yang berbeza. Murid tidak boleh mendapat markah dengan menghafal jawapan pertama.",
    settings: { pre: { name: "Sebelum: perpustakaan sekolah", text: "Perpustakaan terasa panas pada waktu tengah hari. Murid menerima jadual data rekaan bagi dua model." }, post: { name: "Selepas: kantin sekolah", text: "Kantin terasa panas pada waktu rehat. Murid menerima jadual data rekaan yang sama tahap kesukarannya." } },
    prompts: "Arahan untuk setiap murid", data: "Kesetaraan dua tugasan ini belum diuji.", head: ["Domain", "Arahan", "Bukti"], same: "Kerjasama ditaksir semasa perbincangan pendek berpasangan dalam kedua-dua tugasan.",
  },
  pathways: {
    title: "Peluang yang sama dalam setiap laluan sumber", intro: "Alat berbeza, bukti yang sama.", head: ["Laluan", "Apa yang diukur", "Bukti yang dinilai"],
    rows: [["Asas", "Termometer dan jadual ditulis tangan", "Ujian adil, tafsiran data, cadangan"], ["Dipertingkat", "Sensor, anemometer atau meter cahaya", "Ujian adil, tafsiran data, cadangan"], ["Lanjutan", "Pencatat data atau kamera terma", "Ujian adil, tafsiran data, cadangan"]],
  },
  measures: {
    title: "Ukuran pelaksanaan yang lebih luas", intro: "Skor murid sahaja tidak menunjukkan sama ada GreenSTEM berjaya dilaksanakan. Ukuran ini disediakan untuk Pusat Arahan Strategik dan Simulator Nilai Awam (T16).",
    head: ["Ukuran", "Cara mengukur dalam perintis", "Dalam demonstrasi ini"], notMeasured: "Belum diukur",
    items: {
      activities: { name: "Aktiviti dirancang dan dilaksanakan", how: "Kira pelajaran yang dirancang dan yang benar-benar diajar." },
      teacherTime: { name: "Masa bersih guru", how: "Rekod minit merancang dan menyedia, termasuk masa urusan kit." },
      equipment: { name: "Akses dan penggunaan alat khusus", how: "Hari digunakan dibahagi dengan hari tersedia." },
      partners: { name: "Penyertaan rakan berpaut kurikulum", how: "Kira sesi yang memberi bukti pembelajaran, bukan sekadar lawatan." },
      equity: { name: "Akses dan ekuiti pendidikan", how: "Bandingkan penyertaan mengikut lokasi dan keperluan sekolah, tanpa mengenal pasti murid." },
      costParticipant: { name: "Kos bagi setiap murid yang menyertai", how: "Semua kos, termasuk pengangkutan dan kakitangan, dibahagi dengan bilangan peserta." },
      costCompetent: { name: "Kos bagi setiap murid yang mencapai kriteria", how: "Kos yang sama dibahagi dengan murid yang mencapai kriteria. Nyatakan murid yang tidak ditaksir." },
    },
    known: { equipment: "Diminta (simulasi): {items}", equipmentNone: "Tiada permintaan alat khusus", partner: "Dipilih (rekaan): {name}", partnerNone: "Tiada rakan dipilih", criterion: "{reached} daripada {assessed} yang ditaksir mencapai kriteria (rekaan); {unknown} tidak diketahui" },
    criterion: "Kriteria cadangan: sekurang-kurangnya 2 dalam setiap domain selepas pelajaran. Ia bukan standard rasmi.",
    claim: "Tiada tuntutan sebab-akibat atau keberkesanan kos dibuat daripada data simulasi.",
  },
};

const en: Words = {
  title: "GSCA: assessing each student's competency",
  intro: "What can each student show before and after Cool School, and what is the evidence?",
  label: "SYNTHETIC",
  synthetic: "Every student and score here is invented. Do not enter real students' names or marks. Nothing is saved or sent.",
  status: "GSCA (GreenSTEM Sustainability Competency Assessment) is a proposed framework that has not been validated. It complements existing assessment. It is not an official KPM instrument or a national standard, and it does not replace PBD.",
  jump: { summary: "Class summary", student: "One student", tasks: "Comparable tasks", measures: "Delivery measures" },
  start: { title: "Start with the lesson", text: "This assessment belongs to Cool School. It uses the choices from earlier stages, so you are not asked twice.", load: "Load the invented records" },
  context: {
    title: "From this class's journey", lesson: "Lesson", lessonName: "Cool School, Zero Energy", pathway: "Pathway", equipment: "Specialist instruments", partner: "LocalConnect", none: "None chosen", basic: "Basic pathway, no specialist instruments",
    fair: "Equipment earns no marks. The rubric judges students' thinking and evidence, whether they used an ordinary thermometer or a thermal camera.", change: "Change",
  },
  domains: {
    knowledge: { name: "Scientific knowledge and understanding", short: "Knowledge", task: "Explain how heat gets into the model.", levels: [
      "Tries, but the explanation names no way that heat travels, or contradicts it.",
      "Names one way that heat travels, without linking it to the model.",
      "Links one way that heat travels to the right part of the model.",
      "Explains two ways that heat travels, and how the design changes one of them.",
      "Explains the relevant ways that heat travels, uses them to account for the results, and states what the model cannot show." ] },
    reasoning: { name: "Scientific reasoning and systems thinking", short: "Reasoning", task: "Plan a fair test and interpret the data.", levels: [
      "Tries, but the plan changes several things at once and the conclusion does not refer to data.",
      "Names what is changed or measured, but the control is unclear.",
      "Plans a test with a control and describes the pattern in the data.",
      "Keeps the important variables the same, compares temperature rises, and questions an odd reading.",
      "All of the above, and connects the design, the building and the weather as one system, and suggests how to reduce uncertainty." ] },
    values: { name: "Sustainability values and ethical consideration", short: "Values", task: "Weigh who benefits and who bears the cost.", levels: [
      "Tries, but gives only a personal preference, with no effect on other people or the environment.",
      "Mentions one effect on other people or the environment.",
      "Compares one benefit and one drawback of the chosen option.",
      "Weighs environmental effect, cost and comfort, and names who is affected.",
      "All of the above, and justifies the trade-off accepted and considers a different point of view." ] },
    decision: { name: "Evidence-based decision-making and action", short: "Decision", task: "Recommend one change to the school.", levels: [
      "Makes a recommendation that is unrelated to the data, or contradicts it.",
      "Makes a recommendation and mentions data in general terms.",
      "Supports the recommendation with at least one result from the test.",
      "Uses the comparison with the control, and states one limit of the recommendation.",
      "All of the above, and states what evidence would change their mind and the next test in a real classroom." ] },
    collaboration: { name: "Collaboration and communication", short: "Collaboration", task: "Contribute to the group, then explain alone.", levels: [
      "Present, but the teacher saw no contribution to the task when given the chance.",
      "Contributes when asked; the explanation is hard to follow.",
      "Carries out the given role and explains part of the work clearly.",
      "Contributes ideas, responds to others' ideas, and explains the work in correct terms.",
      "All of the above, and helps the group settle a difference using evidence, and adapts the explanation to the listener." ] },
  },
  evidence: { hypothesis: "Hypothesis", explanation: "Scientific explanation", design: "Experimental design", observations: "Recorded observations", interpretation: "Data interpretation", tradeoffs: "Sustainability trade-offs", evaluation: "Design evaluation", recommendation: "Evidence-based recommendation", contribution: "Individual contribution", communication: "Individual explanation" },
  occasions: { pre: "Before", post: "After" },
  states: { assessed: "Assessed", noEvidence: "Score without evidence", missing: "Not assessed" },
  directions: { improved: "Improved", same: "No change", declined: "Declined", incomplete: "Incomplete" },
  summary: {
    title: "Class summary", matched: "{n} of {total} students have complete records before and after. Averages use only these students.", mean: "Average", change: "Average change", points: "percentage points", counts: "Number of students",
    completeness: "Completeness", completenessText: "{done} of {all} domain assessments have a score and evidence.", domains: "Average by domain", outOf: "out of 4",
    caution: "Invented data, small group. It shows how the sums work, not what GreenSTEM achieves. Without a comparison group, even a real change would not prove its cause.",
    same: "Look again at Group {groups}: every member has the same five scores. Was each student assessed individually?", none: "There are no complete matched records, so no average is shown.",
  },
  table: { title: "Students", hint: "Choose a student to see and change the assessment.", student: "Student", group: "Group", incomplete: "no total", open: "View", reset: "Reset the invented records" },
  student: {
    title: "Student {id}", occasion: "Assessment", total: "{total} / 20 = {percent}%", noTotal: "No total", missing: "Not complete: {domains}.", score: "Score", notAssessed: "Not assessed", evidence: "Evidence seen",
    needEvidence: "A score needs at least one piece of evidence before it counts.", profile: "Competency profile", zero: "0 means the teacher saw a performance that fits the level 0 description. If the student was absent or there is no evidence, choose Not assessed.",
    changeText: "Change: {change} percentage points", noChange: "No change is worked out, because one assessment is not complete.",
  },
  rules: { title: "For a fair assessment", items: ["Assess every student, even when they work in groups. Ask each one to write their own explanation and recommendation.", "Use comparable tasks, the same rubric and, if possible, the same assessor before and after.", "Two teachers should score some samples separately and compare.", "Offer other ways to show understanding, such as speaking or sketching. Support does not lower a score.", "Do not use GSCA for grades, student placement or judging teachers."] },
  tasks: {
    title: "Comparable tasks before and after", intro: "The same five prompts, a different setting. Students cannot gain marks by remembering their first answer.",
    settings: { pre: { name: "Before: the school library", text: "The library feels hot at midday. Students receive a table of invented data for two models." }, post: { name: "After: the school canteen", text: "The canteen feels hot at break. Students receive a table of invented data of the same difficulty." } },
    prompts: "Prompts for each student", data: "Whether the two tasks are equally difficult has not been tested.", head: ["Domain", "Prompt", "Evidence"], same: "Collaboration is assessed during a short discussion in pairs in both tasks.",
  },
  pathways: {
    title: "The same opportunity in every resource pathway", intro: "Different instruments, the same evidence.", head: ["Pathway", "What is measured with", "Evidence judged"],
    rows: [["Essential", "Thermometers and a handwritten table", "Fair test, data interpretation, recommendation"], ["Enhanced", "Sensors, an anemometer or a light meter", "Fair test, data interpretation, recommendation"], ["Advanced", "A data logger or thermal camera", "Fair test, data interpretation, recommendation"]],
  },
  measures: {
    title: "Wider delivery measures", intro: "Student scores alone do not show whether GreenSTEM was delivered well. These measures are prepared for the Strategic Command Centre and Public Value Simulator (T16).",
    head: ["Measure", "How a pilot would measure it", "In this demonstration"], notMeasured: "Not measured yet",
    items: {
      activities: { name: "Activities planned and carried out", how: "Count the lessons planned and the lessons really taught." },
      teacherTime: { name: "Net teacher time", how: "Record minutes spent planning and preparing, including time spent on kits." },
      equipment: { name: "Access to and use of specialist equipment", how: "Days used divided by days available." },
      partners: { name: "Curriculum-linked partner participation", how: "Count sessions that produced learning evidence, not just visits." },
      equity: { name: "Educational access and equity", how: "Compare participation by school location and need, without identifying students." },
      costParticipant: { name: "Cost per participating student", how: "All costs, including transport and staff, divided by the number taking part." },
      costCompetent: { name: "Cost per student reaching the criterion", how: "The same cost divided by students who reach the criterion. State how many were not assessed." },
    },
    known: { equipment: "Requested (simulated): {items}", equipmentNone: "No specialist request", partner: "Chosen (invented): {name}", partnerNone: "No partner chosen", criterion: "{reached} of {assessed} assessed reach the criterion (invented); {unknown} not known" },
    criterion: "Proposed criterion: at least 2 in every domain after the lesson. It is not an official standard.",
    claim: "No claim of cause or cost-effectiveness is made from simulated data.",
  },
};

export const GSCA_TEXT: Record<Lang, Words> = { ms, en };
