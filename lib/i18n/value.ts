import type { Dimension, IndicatorId, Risk } from "../command";
import type { BudgetLine, Decision, Field, Kind, Model } from "../value";
import type { Lang } from "./index";

/** Wording for the Strategic Command Centre, pilot scenario and Public Value Simulator (T16). */
type Words = {
  title: string;
  intro: string;
  label: string;
  note: string;
  tabs: { centre: string; pilot: string; simulator: string };
  kinds: Record<Kind, { name: string; text: string }>;
  kindsTitle: string;
  need: { title: string; text: string; items: string[]; evidence: string };
  context: { title: string; none: string; load: string; students: string; pathway: string; equipment: string; partner: string; notChosen: string };
  dimensions: Record<Dimension, { name: string; question: string }>;
  dimensionsTitle: string;
  noScore: string;
  target: string;
  indicators: Record<IndicatorId, { name: string; value?: string; target?: string }>;
  none: string;
  invalid: string;
  groups: { title: string; intro: string; rows: { classroom: string; sampled: string; matched: string; competent: string }; rule: string };
  decision: { title: string; recommendation: string; because: string; options: Record<Decision, { name: string; when: string }>; now: string; notYet: string; human: string };
  risksTitle: string;
  risksBefore: { pilot: string; scale: string };
  risks: Record<Risk, string>;
  pilot: {
    title: string;
    intro: string;
    facts: { schools: string; pupils: string; months: string; ceiling: string };
    budget: string;
    lines: Record<BudgetLine, string>;
    total: string;
    explore: string;
    exploreText: string;
    participants: string;
    spend: string;
    result: string;
    planned: string;
    invalid: string;
    capacity: string;
    capacityText: string;
    capacityOk: string;
    belowTarget: string;
    onTarget: string;
    notTimetable: string;
    separate: string;
    capacityInvalid: string;
    capacityShort: string;
    capacityWarn: string;
    sample: string;
    sampleText: string;
    sampleHead: [string, string, string];
    sampleAll: string;
    samplePart: string;
    sampleRule: string;
  };
  sim: {
    title: string;
    intro: string;
    separate: string;
    models: Record<Model, { name: string; text: string }>;
    horizon: string;
    years: string;
    chart: string;
    more: string;
    less: string;
    equal: string;
    finding: { higher: string; lower: string; mixed: string };
    breakdown: string;
    parts: { equipment: string; basic: string; maintenance: string; service: string; consumables: string; delivery: string; total: string };
    breakEven: string;
    breakPool: string;
    breakProvider: string;
    breakNone: string;
    now: string;
    assumptions: string;
    groups: { main: string; more: string; builder: string };
    builderNote: string;
    fields: Record<Field, string>;
    range: string;
    invalid: string;
    reset: string;
    access: string;
    accessHead: [string, string, string, string];
    sets: string;
    slots: string;
    use: string;
    used: string;
    cost: string;
    ownSet: string;
    byContract: string;
    notComparable: string;
    accessText: string;
    hypothesis: string;
    excludedTitle: string;
    excluded: string[];
    whyTitle: string;
    why: string[];
    noRatio: string;
  };
};

const ms: Words = {
  title: "Pusat Arahan Strategik",
  intro: "Apakah yang diketahui, apakah yang belum, dan keputusan manakah yang wajar sekarang?",
  label: "SIMULASI",
  note: "Tiada angka di sini ialah hasil atau perbelanjaan sebenar. Pembiayaan belum diluluskan, dan ini bukan sistem KPM.",
  tabs: { centre: "Pusat arahan", pilot: "Senario perintis", simulator: "Simulator Nilai Awam" },
  kindsTitle: "Baca setiap angka mengikut labelnya",
  kinds: {
    actual: { name: "Ukuran sebenar", text: "Diukur di sekolah. Belum ada." },
    synthetic: { name: "Nilai rekaan", text: "Direka untuk demonstrasi." },
    target: { name: "Sasaran cadangan", text: "Belum dicapai." },
    assumption: { name: "Andaian ilustrasi", text: "Untuk perancangan sahaja." },
    notMeasured: { name: "Belum diukur", text: "Tidak diketahui. Bukan sifar." },
  },
  need: {
    title: "Keperluan",
    text: "Masalah yang ingin diuji: kelestarian selalunya masuk ke sekolah sebagai aktiviti berasingan, tidak bersambung dengan pelajaran Sains, akses alat, kepakaran komuniti dan pentaksiran.",
    items: ["Guru memerlukan pelajaran yang boleh diajar dengan masa dan alatan yang ada.", "Sekolah memerlukan akses kepada alat khusus yang jarang digunakan.", "Pembuat keputusan memerlukan bukti pembelajaran, bukan bilangan aktiviti."],
    evidence: "Dapatan tinjauan guru tidak diterbitkan dalam versi ini. Pernyataan di atas ialah hujah cadangan, bukan statistik.",
  },
  context: { title: "Pelaksanaan bilik darjah", none: "Tiada kelas dimuatkan. Nilai rekaan akan muncul selepas anda memuat contoh.", load: "Muat contoh Cool School", students: "Murid dalam kelas", pathway: "Laluan", equipment: "Alat khusus", partner: "LocalConnect", notChosen: "Tiada dipilih" },
  dimensionsTitle: "Lima dimensi nilai awam",
  noScore: "Tiada skor keseluruhan. Menggabungkan lima dimensi menjadi satu nombor akan menyembunyikan apa yang belum diketahui.",
  target: "Sasaran",
  dimensions: {
    policy: { name: "Dasar dan keberkesanan pendidikan", question: "Adakah murid belajar apa yang dihasratkan?" },
    economic: { name: "Kecekapan ekonomi", question: "Berapakah kos penuh, dan untuk apa?" },
    environment: { name: "Penjagaan alam sekitar", question: "Adakah kesan alam sekitar benar-benar berkurang?" },
    equity: { name: "Ekuiti sosial", question: "Siapa yang mendapat akses, dan siapa yang tertinggal?" },
    institution: { name: "Kelestarian institusi", question: "Bolehkah ia berterusan tanpa membebankan guru?" },
  },
  none: "–",
  invalid: "Andaian dalam simulator belum sah. Tiada angka ditunjukkan.",
  indicators: {
    gscaChange: { name: "Purata perubahan GSCA berpasangan", value: "{change} mata peratusan, {matched} daripada {records} rekod", target: "+{target} mata peratusan" },
    criterion: { name: "Mencapai kriteria cadangan", value: "{reached} daripada {assessed} yang ditaksir sepenuhnya" },
    completeness: { name: "Kelengkapan bukti", value: "{done} daripada {all} pentaksiran domain", target: "{target}%" },
    activities: { name: "Aktiviti dirancang dan dilaksanakan" },
    pilotCost: { name: "Siling kos perintis", value: "{total}, belum diluluskan" },
    costPerPupil: { name: "Kos bagi setiap murid yang dirancang", value: "{cost} ({pupils} murid)" },
    costPerAccess: { name: "Kos model bagi setiap penggunaan yang dipenuhi, 5 tahun", value: "Dikongsi {pool}; dimiliki {own} ({percent}%)", target: "hipotesis: kurang {target}%" },
    teacherTime: { name: "Masa bersih guru: merancang, menyedia, mentadbir", target: "kurang {target}%" },
    setsNeeded: { name: "Set khusus yang perlu dibeli", value: "{own} jika dimiliki; {pool} jika dikongsi" },
    energy: { name: "Perubahan tenaga atau suhu bilik darjah" },
    reuse: { name: "Bahan diguna semula dan jangka hayat alat" },
    travel: { name: "Perjalanan untuk penghantaran dan lawatan" },
    schoolsReached: { name: "Sekolah dirancang yang mendapat akses", target: "{target}%" },
    specialistAccess: { name: "Alat khusus yang diperlukan kelas", value: "{wanted} diperlukan, {requested} diminta melalui KitShare" },
    location: { name: "Akses mengikut lokasi sekolah" },
    support: { name: "Penyertaan murid yang memerlukan sokongan" },
    utilisation: { name: "Slot pinjaman boleh guna yang digunakan", target: "sekurang-kurangnya {target}%" },
    onTime: { name: "Penghantaran tepat pada masa", target: "sekurang-kurangnya {target}%" },
    functional: { name: "Alat dihantar lengkap dan berfungsi", target: "sekurang-kurangnya {target}%" },
    partner: { name: "Penyertaan LocalConnect", value: "{partner}" },
    roles: { name: "Penyelaras dilantik, dengan masa yang diperuntukkan" },
  },
  groups: {
    title: "Empat kumpulan yang berbeza",
    intro: "Kelas dan pentaksiran tidak mempunyai bilangan murid yang sama.",
    rows: { classroom: "Murid dalam kelas", sampled: "Mempunyai rekod GSCA", matched: "Lengkap sebelum dan selepas", competent: "Mencapai kriteria, daripada {assessed} yang ditaksir selepas pelajaran" },
    rule: "Keputusan sampel tidak mewakili seluruh kelas. Kos perintis tidak dibahagi dengan bilangan ini, kerana ia datang daripada senario yang berbeza.",
  },
  decision: {
    title: "Keputusan yang wajar sekarang",
    recommendation: "Bangunkan perintis bersyarat. Jangan laksana di seluruh negara.",
    because: "Bukti setakat ini ialah rekaan dan pengesahan belum lengkap. Ia cukup untuk mereka bentuk perintis, bukan untuk menuntut kesan.",
    now: "Cadangan sekarang",
    notYet: "Belum boleh dipertimbangkan",
    human: "Keputusan dibuat oleh manusia yang bertanggungjawab, bukan oleh sistem ini.",
    options: {
      continue: { name: "Teruskan", when: "Ke perintis bersyarat sahaja, selepas syarat sebelum perintis dipenuhi." },
      adapt: { name: "Ubah suai", when: "Jika semakan pakar atau ujian fizikal menunjukkan pelajaran, kit atau rubrik perlu diubah." },
      pause: { name: "Jeda", when: "Jika keselamatan, dana atau masa penyelaras belum pasti." },
      stop: { name: "Hentikan", when: "Jika murid tidak mendapat manfaat pembelajaran, atau beban guru bertambah tanpa penyelesaian." },
      scale: { name: "Pertimbangkan peluasan", when: "Hanya selepas penilaian yang sesuai, dengan kumpulan perbandingan dan kos sebenar." },
    },
  },
  risksTitle: "Apa yang masih perlu dibuktikan",
  risksBefore: { pilot: "Sebelum perintis", scale: "Sebelum peluasan" },
  risks: {
    curriculum: "Pengesahan standard terhadap DSKP rasmi",
    teacher: "Semakan guru terhadap pelajaran utama",
    science: "Semakan saintifik dan keselamatan",
    trial: "Ujian fizikal eksperimen",
    rubric: "Semakan rubrik GSCA dan kesetaraan tugasan",
    workload: "Semakan sama ada beban pentaksiran boleh dilaksanakan",
    coordinator: "Peranan dan kapasiti penyelaras disahkan",
    funding: "Kelulusan dana dan perolehan",
    schedule: "Alat tersedia dan jadualnya sepadan dengan kurikulum",
    validation: "Pengesahan penuh instrumen GSCA",
    cost: "Keberkesanan kos sebenar",
    effect: "Penilaian sebab-akibat dengan perbandingan",
    scalability: "Penilaian kebolehluasan",
  },
  pilot: {
    title: "Senario perintis 12 bulan",
    intro: "Senario perancangan ilustrasi. Bukan dana yang diluluskan, dan tiada wang telah dibelanjakan.",
    facts: { schools: "sekolah", pupils: "murid dirancang", months: "bulan", ceiling: "siling" },
    budget: "Belanjawan ilustrasi",
    lines: { kitShare: "KitShare: dua kit khusus", kitDirect: "KitDirect", consumables: "Bahan habis guna", platform: "Platform", training: "Latihan guru", operator: "Pengendali", maintenance: "Penyelenggaraan", evaluation: "Penilaian", contingency: "Luar jangka" },
    total: "Jumlah",
    explore: "Bagaimana jika penyertaan atau kos berubah?",
    exploreText: "Kebanyakan kos ini tidak berkurang apabila murid berkurang, jadi kos bagi setiap murid meningkat.",
    participants: "Murid yang benar-benar menyertai",
    spend: "Jumlah kos (RM)",
    result: "bagi setiap murid yang menyertai",
    planned: "Rancangan: {cost}",
    invalid: "Masukkan nombor bulat: 1 hingga 360 murid, dan RM0 hingga RM500,000.",
    capacity: "Cukupkah dua kit?",
    capacityText: "Andaian sementara, belum disahkan: {weeks} minggu boleh guna, {cycle} minggu bagi setiap pinjaman, {downtime}% masa henti. Ubah andaian ini dalam simulator.",
    capacityOk: "{needed} permintaan dalam {slots} slot pinjaman setahun: {percent}% digunakan.",
    belowTarget: "Ini di bawah sasaran cadangan 70%.",
    onTarget: "Ini memenuhi sasaran cadangan 70%.",
    notTimetable: "Kapasiti tahunan bukan bukti bahawa jadual boleh dilaksanakan. Jadual, logistik, permintaan dan kos perkhidmatan sebenar perlu dikaji.",
    separate: "Dua kit perintis ini berasingan daripada tiga set dalam simulator. Kawasan perintis dan susunan tiga kluster juga masih perlu dikaji.",
    capacityInvalid: "Andaian kapasiti dalam simulator belum sah, jadi tiada angka ditunjukkan. Betulkan andaian itu dahulu.",
    capacityShort: "{slots} slot pinjaman sahaja untuk {needed} sekolah. {short} sekolah tidak mendapat giliran.",
    capacityWarn: "Jika semua sekolah mengajar haba dalam empat minggu yang sama, dua kit hanya memberi {slots} slot. Jadual mesti disahkan dahulu.",
    sample: "Pentaksiran tanpa membebankan guru",
    sampleText: "Semua murid menyertai pelajaran. Hanya sampel yang dipilih sebelum pelajaran ditaksir dengan GSCA, dan sebahagiannya dinilai semula oleh penilai bebas.",
    sampleHead: ["Cara", "Murid ditaksir setiap kelas", "Pertimbangan skor"],
    sampleAll: "Seluruh kelas",
    samplePart: "Sampel, dengan {moderated} dinilai dua kali",
    sampleRule: "Pilih sampel secara rawak atau berstrata, bukan mengikut prestasi. Saiz sampel perlu disahkan oleh penilai.",
  },
  sim: {
    title: "Simulator Nilai Awam",
    intro: "Tiga cara menyediakan alat khusus kepada sekolah, dengan andaian yang boleh anda ubah.",
    separate: "Model ini hanya mengira sumber. Ia berasingan daripada belanjawan perintis RM50,000. Jangan jumlahkan kedua-duanya.",
    models: {
      own: { name: "A. Milik sekolah", text: "Setiap sekolah membeli satu set." },
      pool: { name: "B. Dikongsi, milik KPM", text: "Set KPM, dengan perkhidmatan logistik." },
      provider: { name: "C. Milik penyedia", text: "Yuran merangkumi alat dan penyelenggaraan." },
    },
    horizon: "Tempoh",
    years: "{n} tahun",
    chart: "Jumlah kos tanpa diskaun, skala yang sama bagi setiap tempoh",
    more: "{amount} lebih daripada A",
    less: "{amount} kurang daripada A",
    equal: "sama dengan A",
    finding: {
      higher: "Dengan andaian ini, kedua-dua pilihan perkongsian lebih mahal daripada pemilikan dalam tempoh {n} tahun. Kos perkhidmatan berulang setiap tahun.",
      lower: "Dengan andaian ini, kedua-dua pilihan perkongsian memerlukan wang yang lebih sedikit dalam tempoh {n} tahun. Ini perbezaan ilustrasi, bukan penjimatan kerajaan.",
      mixed: "Dengan andaian ini, tiada jawapan tunggal dalam tempoh {n} tahun: satu pilihan lebih mahal, satu lagi tidak.",
    },
    breakdown: "Pecahan kos, {n} tahun",
    parts: { equipment: "Set khusus, termasuk gantian", basic: "Pek alatan asas", maintenance: "Penyelenggaraan", service: "Perkhidmatan atau yuran", consumables: "Bahan habis guna", delivery: "Penghantaran tambahan", total: "Jumlah" },
    breakEven: "Titik pulang modal, {n} tahun",
    breakPool: "B sama kos dengan A jika perkhidmatan ialah {amount} setahun",
    breakProvider: "C sama kos dengan A jika yuran ialah {amount} setahun bagi setiap sekolah",
    breakNone: "Tiada: kos lain sahaja sudah melebihi A",
    now: "Andaian sekarang: {amount}",
    assumptions: "Ubah andaian",
    groups: { main: "Andaian utama", more: "Andaian lain", builder: "Kapasiti pinjaman" },
    builderNote: "Andaian pemodelan sementara. Ia bukan parameter operasi yang disahkan.",
    fields: {
      schools: "Bilangan sekolah", setCost: "Kos satu set khusus (RM)", sharedSets: "Set dikongsi dalam B", poolService: "Perkhidmatan B setahun (RM)", providerFee: "Yuran C setahun, setiap sekolah (RM)",
      basicPack: "Pek asas setiap sekolah, sekali (RM)", consumables: "Bahan habis guna setahun, setiap sekolah (RM)", life: "Hayat set khusus (tahun)", maintenance: "Penyelenggaraan setahun (% kos set)",
      weeks: "Minggu kit boleh digunakan setahun", cycle: "Minggu bagi setiap pinjaman", downtime: "Masa henti (%)", uses: "Pinjaman setiap sekolah setahun", delivery: "Kos hantar tambahan setiap pinjaman dalam B (RM)",
    },
    range: "{min} hingga {max}",
    invalid: "Betulkan nombor yang ditanda. Keputusan disembunyikan sehingga semua andaian sah.",
    reset: "Kembali kepada andaian asal",
    access: "Berapa banyak permintaan dapat dipenuhi?",
    accessHead: ["", "A. Milik sekolah", "B. Dikongsi", "C. Penyedia"],
    sets: "Set khusus",
    slots: "Slot pinjaman setahun",
    use: "Permintaan dipenuhi",
    used: "Slot yang digunakan (sasaran: 70%)",
    cost: "Kos model bagi setiap penggunaan yang dipenuhi, 5 tahun",
    ownSet: "Sentiasa di sekolah",
    byContract: "Ditentukan oleh kontrak",
    notComparable: "Tidak dikira",
    accessText: "Memiliki set bermaksud ia ada pada bila-bila masa. Meminjam bermaksud menunggu giliran. Kesetaraan akses belum dibuktikan, jadi kos di sini hanya kos model bagi setiap penggunaan yang dipenuhi. Ia ditunjukkan hanya apabila semua permintaan dipenuhi.",
    hypothesis: "Sasaran perintis ialah kos 40% lebih rendah bagi setiap akses setara. Andaian semasa memberi {percent}%. Sasaran itu masih hipotesis.",
    excludedTitle: "Tidak termasuk dalam kiraan",
    excluded: ["Masa guru, penyelaras dan pegawai", "Storan dan insurans", "Pembiayaan dan inflasi", "Nilai baki alat", "Pembaikan besar, kehilangan dan kecurian", "Latihan dan penilaian"],
    whyTitle: "Perkongsian tidak semestinya lebih murah",
    why: ["Ia lebih menarik apabila set mahal, jarang digunakan, dan satu perkhidmatan melayani banyak sekolah.", "Ia kurang menarik apabila set murah, kerap digunakan, atau sekolah jauh antara satu sama lain.", "Walaupun lebih mahal, ia mungkin wajar jika memberi penyelenggaraan, tentukuran dan akses yang sekolah tidak dapat sediakan sendiri. Itu perlu dibuktikan."],
    noRatio: "Tiada nisbah keberkesanan kos dikira, kerana tiada kos dan hasil sebenar yang setara.",
  },
};

const en: Words = {
  title: "Strategic Command Centre",
  intro: "What is known, what is not, and which decision is defensible now?",
  label: "SIMULATION",
  note: "No figure here is a real result or real spending. Funding is not approved, and this is not a KPM system.",
  tabs: { centre: "Command centre", pilot: "Pilot scenario", simulator: "Public Value Simulator" },
  kindsTitle: "Read every figure by its label",
  kinds: {
    actual: { name: "Actual measurement", text: "Measured in schools. None yet." },
    synthetic: { name: "Synthetic value", text: "Invented for the demonstration." },
    target: { name: "Proposed target", text: "Not achieved." },
    assumption: { name: "Illustrative assumption", text: "For planning only." },
    notMeasured: { name: "Not yet measured", text: "Unknown. Not zero." },
  },
  need: {
    title: "The need",
    text: "The problem to be tested: sustainability often enters schools as separate activities, not connected to Science lessons, access to equipment, community expertise and assessment.",
    items: ["Teachers need lessons they can teach with the time and equipment they have.", "Schools need access to specialist instruments that are rarely used.", "Decision-makers need evidence of learning, not a count of activities."],
    evidence: "Findings from the teacher survey are not published in this version. The statements above are the proposal's argument, not statistics.",
  },
  context: { title: "Classroom implementation", none: "No class is loaded. Synthetic values appear once you load the example.", load: "Load the Cool School example", students: "Students in the class", pathway: "Pathway", equipment: "Specialist instruments", partner: "LocalConnect", notChosen: "None chosen" },
  dimensionsTitle: "Five public value dimensions",
  noScore: "There is no overall score. Turning five dimensions into one number would hide what is not yet known.",
  target: "Target",
  dimensions: {
    policy: { name: "Policy and educational effectiveness", question: "Do students learn what was intended?" },
    economic: { name: "Economic efficiency", question: "What is the full cost, and for what?" },
    environment: { name: "Environmental stewardship", question: "Is environmental impact really lower?" },
    equity: { name: "Social equity", question: "Who gets access, and who is left out?" },
    institution: { name: "Institutional sustainability", question: "Can it last without burdening teachers?" },
  },
  none: "–",
  invalid: "An assumption in the simulator is not valid. No figure is shown.",
  indicators: {
    gscaChange: { name: "Average paired GSCA change", value: "{change} percentage points, {matched} of {records} records", target: "+{target} percentage points" },
    criterion: { name: "Reached the proposed criterion", value: "{reached} of {assessed} fully assessed" },
    completeness: { name: "Completeness of evidence", value: "{done} of {all} domain assessments", target: "{target}%" },
    activities: { name: "Activities planned and carried out" },
    pilotCost: { name: "Pilot cost ceiling", value: "{total}, not approved" },
    costPerPupil: { name: "Cost per planned pupil", value: "{cost} ({pupils} pupils)" },
    costPerAccess: { name: "Modelled cost per fulfilled use, 5 years", value: "Shared {pool}; owned {own} ({percent}%)", target: "hypothesis: {target}% lower" },
    teacherTime: { name: "Net teacher time: planning, preparing, administration", target: "{target}% lower" },
    setsNeeded: { name: "Specialist sets to buy", value: "{own} if owned; {pool} if shared" },
    energy: { name: "Change in classroom energy or temperature" },
    reuse: { name: "Materials reused and equipment life" },
    travel: { name: "Travel for deliveries and visits" },
    schoolsReached: { name: "Planned schools given access", target: "{target}%" },
    specialistAccess: { name: "Specialist instruments the class needs", value: "{wanted} needed, {requested} requested through KitShare" },
    location: { name: "Access by school location" },
    support: { name: "Participation of students who need support" },
    utilisation: { name: "Usable loan slots that are used", target: "at least {target}%" },
    onTime: { name: "Deliveries on time", target: "at least {target}%" },
    functional: { name: "Equipment delivered complete and working", target: "at least {target}%" },
    partner: { name: "LocalConnect participation", value: "{partner}" },
    roles: { name: "Coordinator appointed, with time allotted" },
  },
  groups: {
    title: "Four different groups",
    intro: "The class and the assessment do not have the same number of students.",
    rows: { classroom: "Students in the class", sampled: "Have a GSCA record", matched: "Complete before and after", competent: "Reached the criterion, of {assessed} assessed after the lesson" },
    rule: "The sample's results do not represent the whole class. The pilot cost is never divided by these numbers, because it comes from a different scenario.",
  },
  decision: {
    title: "The defensible decision now",
    recommendation: "Develop a conditional pilot. Do not deploy nationwide.",
    because: "The evidence so far is synthetic and validation is incomplete. It is enough to design a pilot, not to claim an effect.",
    now: "Recommended now",
    notYet: "Cannot be considered yet",
    human: "The decision belongs to accountable people, not to this system.",
    options: {
      continue: { name: "Continue", when: "To a conditional pilot only, once the conditions before a pilot are met." },
      adapt: { name: "Adapt", when: "If expert review or a physical trial shows that the lesson, kit or rubric must change." },
      pause: { name: "Pause", when: "If safety, funding or the coordinator's time is not certain." },
      stop: { name: "Stop", when: "If students gain no learning benefit, or teachers' workload grows with no solution." },
      scale: { name: "Consider scaling", when: "Only after an appropriate evaluation, with a comparison group and actual costs." },
    },
  },
  risksTitle: "What still has to be shown",
  risksBefore: { pilot: "Before a pilot", scale: "Before scaling" },
  risks: {
    curriculum: "Standards verified against the official DSKP",
    teacher: "Teacher review of the flagship lesson",
    science: "Scientific and safety review",
    trial: "Physical trial of the experiment",
    rubric: "Review of the GSCA rubric and whether the tasks are comparable",
    workload: "A check that the assessment workload is feasible",
    coordinator: "The coordinator's role and capacity confirmed",
    funding: "Funding and procurement approval",
    schedule: "Equipment available, with a schedule that fits the curriculum",
    validation: "Full validation of the GSCA instrument",
    cost: "Actual cost-effectiveness",
    effect: "An evaluation of cause, with a comparison",
    scalability: "An assessment of whether it can scale",
  },
  pilot: {
    title: "The 12-month pilot scenario",
    intro: "An illustrative planning scenario. It is not approved funding, and no money has been spent.",
    facts: { schools: "schools", pupils: "planned pupils", months: "months", ceiling: "ceiling" },
    budget: "Illustrative budget",
    lines: { kitShare: "KitShare: two specialist kits", kitDirect: "KitDirect", consumables: "Consumables", platform: "Platform", training: "Teacher training", operator: "Operator", maintenance: "Maintenance", evaluation: "Evaluation", contingency: "Contingency" },
    total: "Total",
    explore: "What if participation or cost changes?",
    exploreText: "Most of these costs do not fall when fewer pupils take part, so the cost for each pupil rises.",
    participants: "Pupils who really take part",
    spend: "Total cost (RM)",
    result: "for each pupil who takes part",
    planned: "Plan: {cost}",
    invalid: "Enter whole numbers: 1 to 360 pupils, and RM0 to RM500,000.",
    capacity: "Are two kits enough?",
    capacityText: "Provisional and unverified: {weeks} usable weeks, {cycle} weeks for each loan, {downtime}% downtime. Change these in the simulator.",
    capacityOk: "{needed} requests in {slots} loan slots a year: {percent}% used.",
    belowTarget: "This is below the proposed 70% target.",
    onTarget: "This meets the proposed 70% target.",
    notTimetable: "Annual capacity does not prove that a timetable will work. Actual scheduling, logistics, demand and service costs need a feasibility study.",
    separate: "These two pilot kits are separate from the three sets in the simulator. The pilot area and the three-cluster arrangement also need a feasibility study.",
    capacityInvalid: "The capacity assumptions in the simulator are not valid yet, so no figure is shown. Correct them first.",
    capacityShort: "Only {slots} loan slots for {needed} schools. {short} schools would get no turn.",
    capacityWarn: "If every school teaches heat in the same four weeks, two kits give only {slots} slots. The timetable must be checked first.",
    sample: "Assessment without overloading teachers",
    sampleText: "Every student takes part in the lesson. Only a sample chosen before the lesson is assessed with GSCA, and some are scored again by an independent assessor.",
    sampleHead: ["Approach", "Students assessed in each class", "Scoring decisions"],
    sampleAll: "Whole class",
    samplePart: "Sample, with {moderated} scored twice",
    sampleRule: "Choose the sample at random or by strata, never by performance. An evaluator must confirm its size.",
  },
  sim: {
    title: "Public Value Simulator",
    intro: "Three ways to give schools specialist equipment, with assumptions you can change.",
    separate: "This model counts resources only. It is separate from the RM50,000 pilot budget. Do not add the two together.",
    models: {
      own: { name: "A. School-owned", text: "Each school buys one set." },
      pool: { name: "B. Shared, KPM-owned", text: "KPM's sets, with a logistics service." },
      provider: { name: "C. Provider-owned", text: "The fee covers equipment and maintenance." },
    },
    horizon: "Period",
    years: "{n} years",
    chart: "Total cost, not discounted, on one scale for every period",
    more: "{amount} more than A",
    less: "{amount} less than A",
    equal: "the same as A",
    finding: {
      higher: "On these assumptions, both sharing options cost more than owning over {n} years. The service cost returns every year.",
      lower: "On these assumptions, both sharing options need less money over {n} years. This is an illustrative difference, not a government saving.",
      mixed: "On these assumptions, there is no single answer over {n} years: one option costs more, the other does not.",
    },
    breakdown: "Cost breakdown, {n} years",
    parts: { equipment: "Specialist sets, with replacement", basic: "Basic equipment packs", maintenance: "Maintenance", service: "Service or fee", consumables: "Consumables", delivery: "Extra delivery", total: "Total" },
    breakEven: "Break-even, {n} years",
    breakPool: "B costs the same as A if its service is {amount} a year",
    breakProvider: "C costs the same as A if its fee is {amount} a year for each school",
    breakNone: "None: the other costs alone are already above A",
    now: "Assumed now: {amount}",
    assumptions: "Change the assumptions",
    groups: { main: "Main assumptions", more: "Other assumptions", builder: "Loan capacity" },
    builderNote: "Provisional modelling assumptions. They are not verified operating parameters.",
    fields: {
      schools: "Number of schools", setCost: "Cost of one specialist set (RM)", sharedSets: "Shared sets in B", poolService: "Service in B, a year (RM)", providerFee: "Fee in C, a year for each school (RM)",
      basicPack: "Basic pack for each school, once (RM)", consumables: "Consumables a year for each school (RM)", life: "Life of a specialist set (years)", maintenance: "Maintenance a year (% of set cost)",
      weeks: "Weeks a year the kit can be used", cycle: "Weeks for each loan", downtime: "Downtime (%)", uses: "Loans for each school a year", delivery: "Extra delivery cost for each loan in B (RM)",
    },
    range: "{min} to {max}",
    invalid: "Correct the marked numbers. Results are hidden until every assumption is valid.",
    reset: "Return to the original assumptions",
    access: "How many requests could be met?",
    accessHead: ["", "A. School-owned", "B. Shared", "C. Provider"],
    sets: "Specialist sets",
    slots: "Loan slots a year",
    use: "Requests met",
    used: "Slots used (target: 70%)",
    cost: "Modelled cost per fulfilled use, 5 years",
    ownSet: "Always at the school",
    byContract: "Set by contract",
    notComparable: "Not worked out",
    accessText: "Owning a set means it is there at any time. Borrowing means waiting for a turn. Comparable access has not been shown, so this is only a modelled cost per fulfilled use. It appears only when every request is met.",
    hypothesis: "The pilot target is a 40% lower cost for each comparable access. The current assumptions give {percent}%. The target is still a hypothesis.",
    excludedTitle: "Not included in the sums",
    excluded: ["Time of teachers, coordinators and officers", "Storage and insurance", "Financing and inflation", "Value left in the equipment", "Major repairs, loss and theft", "Training and evaluation"],
    whyTitle: "Sharing is not automatically cheaper",
    why: ["It looks better when a set is costly, rarely used, and one service reaches many schools.", "It looks worse when a set is cheap, used often, or the schools are far apart.", "Even when it costs more, it may be justified if it gives maintenance, calibration and access that schools cannot provide alone. That has to be shown."],
    noRatio: "No cost-effectiveness ratio is worked out, because there are no comparable real costs and outcomes.",
  },
};

export const VALUE_TEXT: Record<Lang, Words> = { ms, en };
