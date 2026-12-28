import type { Domain, Occasion } from "../gsca";
import type { ToolId } from "../toolkit";
import type { Lang } from "./index";

/** Words of the offline GSCA Toolkit: the page and the printed files share them. */
type Words = {
  title: string; intro: string; get: string; tools: Record<ToolId, { name: string; text: string; kind: string; button: string }>;
  preview: string; status: string; flowTitle: string; flow: [string, string][]; flowNote: string; example: string; exampleText: string; method: string;
  form: { title: string; code: string; codeNote: string; className: string; date: string; lesson: string; domain: string; when: string; score: string; evidence: string; total: string; rule: string; zero: string; dash: string; notes: string; focus: string; foot: string };
  guide: { title: string; what: string; whatText: string[]; steps: string; stepItems: string[]; integrity: string; integrityItems: string[]; levels: string; levelsNote: string; level: string; look: string; privacy: string; privacyItems: string[] };
  tasks: { title: string; draft: string; intro: string; student: string; prompts: string; time: string; settings: Record<Occasion, { name: string; story: string; a: string; b: string; info: string }>; table: string; minute: string; data: string;
    exampleTitle: string; exampleIntro: string; head: [string, string, string, string]; answers: Record<Domain, [string, string]>; sum: string; gap: string };
};

export const TOOLKIT_TEXT: Record<Lang, Words> = {
  ms: {
    title: "Taksir di kelas, atas kertas",
    intro: "Tiada skor murid perlu dimasukkan ke dalam laman web.",
    get: "Muat turun",
    tools: {
      guide: { name: "Panduan guru", text: "Lima domain, skor 0 hingga 4", kind: "PDF", button: "Muat Turun Panduan Guru" },
      form: { name: "Borang murid", text: "Sebelum dan selepas, satu halaman", kind: "PDF", button: "Muat Turun Borang Murid" },
      summary: { name: "Ringkasan kelas", text: "Mengira purata secara automatik", kind: "Excel", button: "Muat Turun Ringkasan Kelas" },
      tasks: { name: "Tugasan dan contoh skor", text: "Dua tugasan setara, belum disahkan", kind: "PDF", button: "Muat Turun Tugasan" },
    },
    preview: "Pratonton borang murid",
    status: "GSCA ialah rangka cadangan yang belum disahkan. Ia bukan instrumen rasmi KPM dan tidak menggantikan PBD.",
    flowTitle: "Daripada bukti kepada laporan",
    flow: [["Di kelas", "Guru melihat bukti dan mengisi borang kertas."], ["Selepas kelas", "Guru menyalin skor sekali sahaja ke dalam fail Excel di komputer sendiri."], ["Laporan perintis", "Sekolah berkongsi angka kelas sahaja, tanpa nama atau kod murid."]],
    flowNote: "Aturan pelaporan ini ialah cadangan. Tiada fail dihantar kepada GreenSTEM.",
    example: "Lihat contoh ringkasan kelas",
    exampleText: "Sepuluh murid rekaan. Fail Excel mengandungi contoh yang sama.",
    method: "Cara GSCA berfungsi",
    form: {
      title: "Borang Pentaksiran Murid", code: "Kod murid", codeNote: "bukan nama", className: "Kelas", date: "Tarikh", lesson: "Pelajaran atau projek", domain: "Domain", when: "Masa", score: "Bulatkan skor", evidence: "Tandakan bukti yang dilihat",
      total: "Jumlah / 20", rule: "Tiada bukti, tiada jumlah. Tulis jumlah hanya jika kelima-lima domain ada skor dan bukti.", zero: "0 = guru melihat prestasi pada tahap 0.", dash: "– = belum ditaksir.", notes: "Pemerhatian guru", focus: "Fokus seterusnya",
      foot: "GSCA, rangka cadangan yang belum disahkan. Bukan instrumen rasmi KPM. Tidak menggantikan PBD.",
    },
    guide: {
      title: "Panduan Guru GSCA", what: "Untuk apa",
      whatText: ["GSCA (GreenSTEM Sustainability Competency Assessment) membantu guru melihat apa yang boleh ditunjukkan oleh setiap murid sebelum dan selepas pelajaran kelestarian.", "Ia rangka cadangan yang belum disahkan. Ia bukan instrumen rasmi KPM dan tidak menggantikan PBD."],
      steps: "Enam langkah", stepItems: ["Cetak satu borang bagi setiap murid. Tulis kod, bukan nama.", "Sebelum pelajaran, beri tugasan perpustakaan. Isi baris Sebelum.", "Ajar pelajaran atau projek seperti biasa.", "Selepas pelajaran, beri tugasan kantin. Isi baris Selepas.", "Salin skor ke dalam fail Ringkasan Kelas. Purata dikira sendiri.", "Lihat domain yang terendah. Rancang pengajaran seterusnya."],
      integrity: "Peraturan skor", integrityItems: ["Beri skor hanya apabila bukti dilihat, dan tandakan bukti itu.", "0 ialah prestasi yang dilihat. Jika murid tidak hadir atau bukti tiada, bulatkan –, bukan 0.", "Tulis jumlah hanya jika kelima-lima domain ada skor dan bukti."],
      levels: "Huraian skor", levelsNote: "Pilih huraian yang paling hampir dengan apa yang murid tunjukkan sendiri. Contoh huraian menggunakan topik haba dan bangunan.", level: "Skor", look: "Bukti yang boleh dilihat",
      privacy: "Lindungi murid", privacyItems: ["Simpan borang dan fail Excel mengikut peraturan sekolah.", "Kongsi helaian Laporan sahaja. Ia tidak mengandungi nama atau kod murid.", "Jangan jadikan GSCA sebagai asas gred, penempatan murid atau penilaian guru."],
    },
    tasks: {
      title: "Tugasan dan Contoh Skor GSCA", draft: "DRAF. Belum disemak oleh guru Sains atau pakar pentaksiran. Kesetaraan dua tugasan belum diuji.", intro: "Beri tugasan pertama sebelum pelajaran dan tugasan kedua selepas pelajaran. Setiap murid menjawab sendiri.",
      student: "Kod murid: ____________   Kelas: ____________   Tarikh: ____________", prompts: "Jawab sendiri", time: "Cadangan masa: 25 minit menulis, kemudian 5 minit berbincang secara berpasangan.",
      settings: {
        pre: { name: "Tugasan sebelum: Perpustakaan yang panas", story: "Perpustakaan sekolah terasa panas pada waktu tengah hari. Dua model kadbod yang sama saiz diletakkan di bawah lampu yang sama. Hanya warna bumbung berbeza.", a: "Model A: bumbung gelap", b: "Model B: bumbung cerah", info: "Mengecat bumbung perpustakaan dengan warna cerah: RM900, dan perlu dicat semula setiap 3 tahun. Cahaya yang dipantulkan mungkin menyilaukan kelas di sebelah." },
        post: { name: "Tugasan selepas: Kantin yang panas", story: "Kantin sekolah terasa panas pada waktu rehat. Dua model kadbod yang sama saiz diletakkan di bawah lampu yang sama. Hanya teduhan pada dinding berbeza.", a: "Model A: tiada teduhan", b: "Model B: ada teduhan", info: "Memasang teduhan di kantin: RM1,100, dan perlu dibersihkan setiap tahun. Kawasan peniaga mungkin menjadi lebih gelap." },
      },
      table: "Suhu udara di dalam model (°C)", minute: "Minit", data: "Semua bacaan dan kos ialah rekaan.",
      exampleTitle: "Contoh skor: tugasan perpustakaan", exampleIntro: "Murid rekaan, kod C-01. Contoh ini menunjukkan cara memadankan bukti dengan huraian skor.", head: ["Domain", "Apa yang murid tunjukkan", "Skor", "Sebab"],
      answers: {
        knowledge: ["“Haba matahari sampai ke bumbung melalui sinaran. Bumbung gelap menyerap lebih banyak.”", "Satu cara haba berpindah, dikaitkan dengan bahagian model yang betul."],
        reasoning: ["“Saiz model, lampu dan masa mesti sama. A naik 6.9 °C, B naik 3.0 °C. Bacaan 33.9 °C pada minit 10 ganjil, jadi saya akan ulang.”", "Kawalan jelas, kenaikan suhu dibandingkan, bacaan ganjil disoal."],
        values: ["“Bumbung cerah boleh menyilaukan kelas sebelah.”", "Satu kesan kepada orang lain sahaja. Tiada perbandingan."],
        decision: ["“Saya cadangkan bumbung cerah kerana suhu naik 3.0 °C sahaja.”", "Disokong oleh satu keputusan ujian. Tiada had cadangan dinyatakan."],
        collaboration: ["Guru melihat murid mencatat masa untuk pasangannya dan menerangkan jadual dengan jelas.", "Menjalankan peranan yang diberi dan menerangkan sebahagian kerja."],
      },
      sum: "Jumlah: 10 daripada 20, iaitu 50%.", gap: "Jika guru tidak melihat bukti bagi satu domain, contohnya Nilai, bulatkan – dan jangan tulis jumlah. Jumlah 9 daripada 16 tidak boleh dibandingkan dengan 10 daripada 20.",
    },
  },
  en: {
    title: "Assess in class, on paper",
    intro: "No student score has to be entered on a website.",
    get: "Download",
    tools: {
      guide: { name: "Teacher guide", text: "Five domains, scores 0 to 4", kind: "PDF", button: "Download the Teacher Guide" },
      form: { name: "Student form", text: "Before and after, one page", kind: "PDF", button: "Download the Student Form" },
      summary: { name: "Class summary", text: "Works out the averages by itself", kind: "Excel", button: "Download the Class Summary" },
      tasks: { name: "Tasks and a scored example", text: "Two comparable tasks, not yet validated", kind: "PDF", button: "Download the Tasks" },
    },
    preview: "Preview of the student form",
    status: "GSCA is a proposed framework that has not been validated. It is not an official KPM instrument and does not replace PBD.",
    flowTitle: "From evidence to report",
    flow: [["In class", "The teacher sees the evidence and fills in the paper form."], ["After class", "The teacher copies the scores once into an Excel file on their own computer."], ["Pilot report", "The school shares class figures only, without names or student codes."]],
    flowNote: "This reporting arrangement is a proposal. No file is sent to GreenSTEM.",
    example: "See an example class summary",
    exampleText: "Ten invented students. The Excel file holds the same example.",
    method: "How GSCA works",
    form: {
      title: "Student Assessment Form", code: "Student code", codeNote: "not a name", className: "Class", date: "Date", lesson: "Lesson or project", domain: "Domain", when: "When", score: "Circle the score", evidence: "Tick the evidence you saw",
      total: "Total / 20", rule: "No evidence, no total. Write a total only if all five domains have a score and evidence.", zero: "0 = the teacher saw a performance at level 0.", dash: "– = not assessed yet.", notes: "Teacher's observations", focus: "Next focus",
      foot: "GSCA, a proposed framework that has not been validated. Not an official KPM instrument. Does not replace PBD.",
    },
    guide: {
      title: "GSCA Teacher Guide", what: "What it is for",
      whatText: ["GSCA (GreenSTEM Sustainability Competency Assessment) helps a teacher see what each student can show before and after a sustainability lesson.", "It is a proposed framework that has not been validated. It is not an official KPM instrument and does not replace PBD."],
      steps: "Six steps", stepItems: ["Print one form for each student. Write a code, not a name.", "Before the lesson, give the library task. Fill in the Before rows.", "Teach the lesson or project as usual.", "After the lesson, give the canteen task. Fill in the After rows.", "Copy the scores into the Class Summary file. It works out the averages.", "Look at the lowest domain. Plan what to teach next."],
      integrity: "Scoring rules", integrityItems: ["Give a score only when you have seen the evidence, and tick that evidence.", "0 is a performance that you saw. If the student was absent or there is no evidence, circle –, not 0.", "Write a total only if all five domains have a score and evidence."],
      levels: "What each score means", levelsNote: "Choose the description closest to what the student showed alone. The descriptions use the topic of heat and buildings.", level: "Score", look: "Evidence you may see",
      privacy: "Protect students", privacyItems: ["Keep the forms and the Excel file as your school's rules require.", "Share the Report sheet only. It holds no student names or codes.", "Do not use GSCA for grades, placing students or judging teachers."],
    },
    tasks: {
      title: "GSCA Tasks and Scored Example", draft: "DRAFT. Not yet reviewed by a Science teacher or an assessment expert. Whether the two tasks are equally hard has not been tested.", intro: "Give the first task before the lesson and the second after it. Each student answers alone.",
      student: "Student code: ____________   Class: ____________   Date: ____________", prompts: "Answer on your own", time: "Suggested time: 25 minutes of writing, then 5 minutes of talk in pairs.",
      settings: {
        pre: { name: "Task before: The hot library", story: "The school library feels hot at midday. Two cardboard models of the same size stand under the same lamp. Only the roof colour differs.", a: "Model A: dark roof", b: "Model B: light roof", info: "Painting the library roof a light colour: RM900, and it must be painted again every 3 years. The reflected light may dazzle the classroom next to it." },
        post: { name: "Task after: The hot canteen", story: "The school canteen feels hot at break time. Two cardboard models of the same size stand under the same lamp. Only the shade on the wall differs.", a: "Model A: no shade", b: "Model B: with shade", info: "Fitting shade at the canteen: RM1,100, and it must be cleaned every year. The food sellers' area may become darker." },
      },
      table: "Air temperature inside the model (°C)", minute: "Minute", data: "All readings and costs are invented.",
      exampleTitle: "Scored example: the library task", exampleIntro: "An invented student, code C-01. It shows how to match evidence with the descriptions.", head: ["Domain", "What the student showed", "Score", "Why"],
      answers: {
        knowledge: ["“The Sun's heat reaches the roof by radiation. A dark roof absorbs more.”", "One way that heat travels, linked to the right part of the model."],
        reasoning: ["“The model size, lamp and time must be the same. A rose by 6.9 °C, B by 3.0 °C. The reading of 33.9 °C at minute 10 is odd, so I would repeat it.”", "A clear control, temperature rises compared, an odd reading questioned."],
        values: ["“A light roof may dazzle the class next door.”", "Only one effect on other people. Nothing is compared."],
        decision: ["“I recommend the light roof because the temperature rose by only 3.0 °C.”", "Supported by one test result. No limit of the recommendation is given."],
        collaboration: ["The teacher saw the student keep time for a partner and explain the table clearly.", "Carries out the given role and explains part of the work."],
      },
      sum: "Total: 10 of 20, which is 50%.", gap: "If the teacher saw no evidence for one domain, such as Values, circle – and write no total. A total of 9 of 16 cannot be compared with 10 of 20.",
    },
  },
};
