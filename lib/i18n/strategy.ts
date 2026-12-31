import type { AdaptReason, Missing, Outcome, PauseReason, Status } from "../decision";
import type { StageId } from "../growth";
import type { HeadlineId } from "../performance";
import type { READINESS } from "../governance";
import type { Lang } from "./index";

/** Wording of the pilot strategy (SPEC 18.29): headlines, decision rules, money, readiness, stages and the five-year check. */
type Words = {
  headlines: { title: string; proposed: string; items: Record<HeadlineId, { name: string; when: string }>; status: Record<Status, string>; empty: string; of: string; cut: string; more: string };
  rotation: { title: string; reserve: string; text: string; downtime: string };
  money: { title: string; base: string; contingency: string; planned: string; reserve: string; ceiling: string; committed: string; actual: string; none: string; reserveNote: string; notMeasured: string };
  priority: { title: string; text: string; why: string; open: string };
  rules: { title: string; note: string; safety: string; gap: string; columns: Record<"continue" | "adapt" | "pause", { name: string; text: string; items: string[] }>; verdict: string; outcomes: Record<Outcome, string>; reasons: string; missing: string; missingNote: string; person: string };
  pause: Record<PauseReason, string>; adapt: Record<AdaptReason, string>; gaps: Record<Missing, string>;
  ready: { title: string; text: string; funded: string; line: string; open: string; count: string; note: string; items: Record<(typeof READINESS)[number]["id"], string> };
  stages: { title: string; text: string; items: Record<StageId, { name: string; schools: string; text: string; gate: string }>; need: string; now: string; gate: string; note: string };
  cost: { name: string; intro: string; students: string; loans: string; spend: string; perStudent: string; perLoan: string; perService: string; perServiceNote: string; none: string; y: string; plan: string; change: { none: string; student: string; loan: string }; reading: { people: string; money: string; both: string; same: string }; threshold: string; action: { less: string; plan: string }; assume: string[] };
  capacity: { name: string; schools: string; perHub: string; kits: string; hubs: string; kitsOut: string; slots: string; use: string; buy: string; run: string; y: string; needed: string; possible: string; changed: string; result: { enough: string; exact: string; short: string }; threshold: string; action: { enough: string; exact: string; short: string }; assume: string[] };
  life: string; use: string; assumptions: string; lifeAssume: string[];
  five: { title: string; years: string; label: string; intro: string; simple: string; head: string[]; total: string; parts: { equipment: string; service: string; maintenance: string; basic: string; consumables: string; replacement: string }; sum: string; compare: string; excluded: string; pilot: string };
  cycle: { title: string; text: string; answers: [string, string][]; note: string };
  method: { title: string; items: string[]; limits: string; limitItems: string[] };
};

export const STRATEGY_TEXT: Record<Lang, Words> = {
  ms: {
    headlines: {
      title: "Lima penunjuk utama", proposed: "Syarat cadangan, bukan piawaian rasmi.",
      items: {
        completion: { name: "Kebolehpercayaan operasi", when: "Semua 6 sekolah selesai" },
        prepTime: { name: "Beban kerja guru", when: "Masa penyediaan kurang 20%" },
        competency: { name: "Kompetensi ESD", when: "2 daripada 3 kompetensi berkembang" },
        spend: { name: "Daya maju kewangan", when: "Dalam siling yang diluluskan" },
        voice: { name: "Suara dan tindakan murid", when: "Semua 6 sekolah menjawab murid" },
      },
      status: { met: "Syarat dipenuhi", notYet: "Belum memenuhi syarat", unknown: "Bukti belum mencukupi" }, empty: "Belum diukur", of: "{n} daripada {all}", cut: "−{n}%", more: "Lihat semua penunjuk",
    },
    rotation: { title: "Pusingan kit: 12 minggu", reserve: "Simpanan dan penilaian", text: "Jadual contoh. Sekolah belum dipilih.", downtime: "Hantar, semak dan bersih mengambil kira-kira 1.2 minggu bagi setiap kit. Baki untuk kerosakan dan penilaian: kira-kira 1.8 minggu." },
    money: { title: "Kedudukan kewangan", base: "Kos asas", contingency: "Luar jangka", planned: "Dirancang", reserve: "Simpanan bersyarat", ceiling: "Siling cadangan", committed: "Komitmen diluluskan", actual: "Perbelanjaan sebenar", none: "Tiada", reserveNote: "Simpanan perlu kelulusan. Ia bukan perbelanjaan.", notMeasured: "Belum bermula" },
    priority: { title: "Tindakan utama sekarang", text: "Lengkapkan persediaan dahulu. Peluasan kemudian.", why: "0 daripada 13 perkara disahkan. Sembilan belum ada dana.", open: "Lihat senarai" },
    rules: {
      title: "Bila teruskan, ubah atau berhenti", note: "Cadangan. Bukan dasar rasmi.", safety: "Isu keselamatan yang serius mengatasi semua keputusan baik.", gap: "Tiada bukti tidak bermaksud prestasi lemah.",
      columns: {
        continue: { name: "Teruskan", text: "Ke fasa replikasi, bukan nasional.", items: ["Semua 6 sekolah selesai", "Masa penyediaan kurang 20%", "Bukti ESD cukup dan positif", "Belanja dalam had", "Semua sekolah menjawab murid", "Operasi berdaya maju"] },
        adapt: { name: "Ubah suai", text: "Baiki, kemudian uji semula.", items: ["Hanya 5 sekolah selesai", "Beban guru masih tinggi", "Bukti tidak lengkap", "Kos operasi melebihi rancangan", "Mana-mana syarat perlu dibaiki"] },
        pause: { name: "Jeda atau henti", text: "Jangan luaskan.", items: ["4 sekolah atau kurang selesai", "Tiada pengendali yang mampan", "Isu keselamatan atau data yang serius", "Belanja melebihi had tanpa kebenaran", "Keperluan asas tidak dipenuhi"] },
      },
      verdict: "Apa yang dicadangkan oleh peraturan ini", outcomes: { continue: "Pertimbangkan fasa seterusnya", adapt: "Ubah suai dan uji semula", pause: "Jeda atau hentikan", insufficient: "Bukti belum mencukupi untuk memutuskan" }, reasons: "Sebab", missing: "Belum dilaporkan", missingNote: "Jurang bukti, bukan prestasi lemah.", person: "Peraturan ini mencadangkan. Pihak yang bertanggungjawab memutuskan.",
    },
    pause: { fewSchools: "Empat sekolah atau kurang selesai.", noOperator: "Tiada susunan operasi yang berdaya maju.", safety: "Ada isu keselamatan atau perlindungan data yang belum selesai.", overspent: "Perbelanjaan melebihi siling tanpa kebenaran." },
    adapt: { fiveSchools: "Hanya lima sekolah selesai.", workload: "Masa penyediaan belum berkurang 20%.", thinEvidence: "Tidak semua sekolah mempunyai 80% bukti berpadanan.", learning: "Kurang daripada dua kompetensi menunjukkan perkembangan.", voice: "Tidak semua sekolah menjawab cadangan murid.", serviceCost: "Kos operasi melebihi RM12,000 yang dirancang.", overCeiling: "Perbelanjaan melebihi siling, dengan kebenaran.", reserve: "Simpanan digunakan tanpa kelulusan yang direkodkan." },
    gaps: { completed: "Sekolah yang selesai", prepCut: "Perubahan masa guru", learning: "Bukti kompetensi", adequate: "Kecukupan bukti di setiap sekolah", spend: "Perbelanjaan", responses: "Jawapan sekolah", concerns: "Isu keselamatan dan data", operator: "Susunan operasi" },
    ready: {
      title: "Kesediaan sebelum Minggu 1", text: "2 hingga 4 minggu persediaan, sebelum 12 minggu perintis.", funded: "Ada dalam belanjawan", line: "Bahagian belanjawan", open: "Belum ada dana", count: "{n} daripada {all} disahkan", note: "RM45,000 tidak menampung sembilan perkara ini.",
      items: { schools: "Sekolah peserta", calendar: "Kalendar dan jadual waktu", orientation: "Orientasi guru", validation: "Pengesahan kurikulum dan PBD–ESD", baseline: "Garis dasar sekolah", audit: "Audit aset sedia ada", operator: "Pengendali", custodian: "Penjaga aset", storage: "Lokasi simpanan dan operasi", logistics: "Logistik", repair: "Pembaikan dan gantian", approval: "Kelulusan belanjawan", privacy: "Penyelidikan dan perlindungan data" },
    },
    stages: {
      title: "Fasa peluasan", text: "Ikut bukti dan kelulusan, bukan tarikh.", need: "{hubs} hab · {kits} kit", now: "Dicadangkan sekarang", gate: "Syarat", note: "Bilangan ialah julat cadangan. Hab ialah kluster operasi, bukan bangunan.",
      items: {
        feasibility: { name: "Kebolehlaksanaan", schools: "6", text: "Uji bahan, masa guru dan kit.", gate: "Lima syarat perintis dipenuhi" },
        replication: { name: "Replikasi", schools: "18–24", text: "Uji di sekolah berbeza.", gate: "Hasil serupa di sekolah baharu" },
        validation: { name: "Pengesahan", schools: "48–60", text: "Lebih daripada satu kluster.", gate: "Ada kumpulan perbandingan" },
        regional: { name: "Peluasan wilayah", schools: "150–155", text: "Uji pada skala sebenar.", gate: "Kos dan kapasiti terbukti" },
        strategic: { name: "Senario strategik", schools: "hingga 1,500", text: "Model sahaja.", gate: "Bukan sasaran" },
      },
    },
    cost: {
      name: "Jika kurang murid atau sekolah selesai?", intro: "Penyertaan membahagikan wang yang sama. Perbelanjaan mengubah jumlah wang itu.",
      students: "Murid yang menyertai", loans: "Sekolah yang selesai pinjaman", spend: "Andaian perbelanjaan", perStudent: "Kos penuh setiap murid", perLoan: "Kos penuh setiap pinjaman selesai", perService: "Kos operasi langsung setiap pinjaman", perServiceNote: "RM12,000 ÷ {n}", none: "Tidak dapat dikira", y: "Kos penuh setiap murid", plan: "Rancangan",
      change: { none: "Tiada perubahan daripada rancangan.", student: "Setiap murid: {n} berbanding rancangan.", loan: "Setiap pinjaman selesai: {n} berbanding rancangan." },
      reading: { people: "Penyertaan berubah. Perbelanjaan kekal, jadi wang yang sama dibahagi kepada bilangan yang berbeza.", money: "Perbelanjaan berubah. Penyertaan kekal seperti rancangan.", both: "Penyertaan dan perbelanjaan kedua-duanya berubah.", same: "Mengikut rancangan: 180 murid, 6 sekolah, RM45,000." },
      threshold: "Lima sekolah: ubah suai. Empat atau kurang: jeda. Kos setiap murid yang boleh diterima belum dipersetujui.",
      action: { less: "Cari sebab kelas atau sekolah tercicir sebelum menilai kos. Kebanyakan kos tidak turun apabila murid berkurang.", plan: "Rekod kos operasi sebenar bagi setiap pinjaman dari hari pertama." },
      assume: ["Kos penuh termasuk pembangunan, latihan, penilaian dan pembelian kit.", "Kos operasi langsung hanya kos menjalankan pinjaman. Bahagian kos ini tidak turun automatik apabila pinjaman berkurang.", "Kit boleh digunakan lagi selepas perintis, tetapi nilai bakinya tidak dianggarkan tanpa bukti.", "Semua angka ialah andaian perancangan, bukan perbelanjaan sebenar."],
    },
    capacity: {
      name: "Berapa hab dan kit diperlukan?", schools: "Sekolah yang menyertai", perHub: "Sekolah bagi setiap hab", kits: "Kit bagi setiap hab", hubs: "hab", kitsOut: "kit khusus", slots: "pinjaman yang mungkin setahun", use: "slot dirancang digunakan", buy: "pembelian kit", run: "perkhidmatan setahun", y: "Pinjaman setahun", needed: "Dirancang", possible: "Mungkin",
      changed: "{n} sekolah, {p} bagi setiap hab, {k} kit bagi setiap hab.", result: { enough: "Kapasiti mencukupi, dengan {s} slot lebihan untuk kerosakan dan waktu puncak.", exact: "Setiap slot diperlukan. Tiada ruang untuk kerosakan.", short: "{s} sekolah tidak mendapat giliran." },
      threshold: "Setiap kit memberi 10 pinjaman setahun: 30 minggu boleh guna, tiga minggu setiap pinjaman.", action: { enough: "Slot lebihan ialah perlindungan perkhidmatan. Jangan jana permintaan untuk memenuhinya.", exact: "Tambah kit atau kurangkan sekolah bagi setiap hab.", short: "Jangan mula pada skala ini tanpa lebih banyak kit atau hab." },
      assume: ["30 minggu itu sudah minggu boleh guna, jadi masa henti tidak ditolak lagi.", "Satu pinjaman dirancang bagi setiap sekolah setahun.", "RM5,000 setiap kit dan RM18,000 perkhidmatan setiap hab setahun. Bukan sebut harga.", "Ini sebahagian kos sahaja. Pengangkutan, waktu puncak, jarak dan kalendar sekolah boleh mengurangkan kapasiti."],
    },
    life: "Bila berkongsi lebih berdaya maju daripada memiliki?", use: "Apa jadi kepada kos setiap penggunaan?", assumptions: "Andaian",
    lifeAssume: ["Lima tahun. Kit RM5,000 bertahan lima tahun, dengan 10% penyelenggaraan setahun dalam kedua-dua model.", "Milik sekolah: tiada kos penyelarasan dikira, walaupun guru atau makmal perlu menjaga alat itu. Kos sebenarnya mungkin lebih tinggi.", "Hab dikongsi: RM18,000 perkhidmatan setahun merangkumi penyelarasan dan penghantaran.", "Yuran penyedia (Model C) tiada sebut harga. Ia kekal sebagai andaian boleh ubah dalam laporan sokongan."],
    five: {
      title: "Semakan kiraan lima tahun", years: "Tahun demi tahun (RM)", label: "Semakan aritmetik laluan terdahulu. Bukan jadual yang disyorkan.", intro: "Jumlah RM5.46 juta dapat dihasilkan semula. Beza daripada RM3.879 juta ialah tiga kos yang tidak dikira dalam subtotal ringkas itu.",
      simple: "Subtotal ringkas: kit dan perkhidmatan", head: ["Tahun", "Sekolah", "Baharu", "Hab", "Kit sedia ada", "Kit baharu", "Beli kit", "Perkhidmatan", "Penyelenggaraan", "Pek asas", "Bahan", "Gantian", "Jumlah", "Terkumpul"], total: "Jumlah",
      parts: { equipment: "Beli kit khusus", service: "Perkhidmatan hab", maintenance: "Penyelenggaraan kit", basic: "Pek asas, sekali bagi setiap sekolah", consumables: "Bahan habis guna", replacement: "Gantian kit (hayat lima tahun)" },
      sum: "Hab dikongsi, lima tahun", compare: "Dengan andaian seunit yang sama, milik sekolah berjumlah {own}. Perbezaan ini ilustrasi, bukan penjimatan.", excluded: "Tidak termasuk: latihan, penilaian, platform, inflasi, storan, insurans, kehilangan, dan masa guru atau pegawai.", pilot: "Tahun 1 di sini ialah satu tahun penuh dengan tiga kit. Ia bukan perintis sebenar, yang hanya 12 minggu dengan dua kit dan belanjawan berasingan.",
    },
    cycle: { title: "Pembelajaran → Bukti → Tindakan", text: "Murid membentangkan cadangan kepada wakil sekolah. Sekolah menjawab dengan satu sebab ringkas.", answers: [["Laksana", "Sekolah akan mencubanya."], ["Ubah suai", "Idea diterima dengan perubahan."], ["Tidak diterima", "Penolakan yang bersebab juga pembelajaran."]], note: "Persetujui tarikh jawapan dengan sekolah sebelum bermula. Kejayaan bukan bilangan cadangan yang diterima." },
    method: {
      title: "Cara pembelajaran dinilai", items: ["Semua 180 murid menggunakan kit.", "Sampel: kira-kira 10 murid setiap sekolah, 60 semuanya.", "Bukti sebelum dan selepas dipadankan tanpa nama oleh penilai yang dilantik.", "Sasaran: 8 daripada 10 pasangan lengkap di setiap sekolah. Bukan saiz sampel statistik.", "Masa orientasi guru dilaporkan berasingan."],
      limits: "Had yang perlu dinyatakan", limitItems: ["Perubahan sebelum dan selepas tidak membuktikan punca.", "Sekolah pedalaman didahulukan, jadi kesan lokasi dan masa bercampur.", "Hanya enam sekolah.", "Ini bukan kajian rawak."],
    },
  },
  en: {
    headlines: {
      title: "Five headline indicators", proposed: "Proposed pilot success conditions, not official standards.",
      items: {
        completion: { name: "Operational reliability", when: "All 6 schools complete" },
        prepTime: { name: "Teacher workload", when: "Preparation time falls 20%" },
        competency: { name: "ESD competencies", when: "Growth in 2 of 3 competencies" },
        spend: { name: "Financial viability", when: "Within the approved ceiling" },
        voice: { name: "Student voice and action", when: "All 6 schools answer students" },
      },
      status: { met: "Condition met", notYet: "Condition not yet met", unknown: "Not enough evidence" }, empty: "Not yet measured", of: "{n} of {all}", cut: "−{n}%", more: "See every indicator",
    },
    rotation: { title: "Kit rotation: 12 weeks", reserve: "Reserve and evaluation", text: "An example timetable. No school has been chosen.", downtime: "Delivery, checks and cleaning take about 1.2 weeks for each kit. Left for breakdowns and evaluation: about 1.8 weeks." },
    money: { title: "Financial position", base: "Base cost", contingency: "Contingency", planned: "Planned", reserve: "Conditional reserve", ceiling: "Proposed ceiling", committed: "Approved commitments", actual: "Actual spending", none: "None", reserveNote: "The reserve needs approval. It is not spending.", notMeasured: "Not started" },
    priority: { title: "The priority now", text: "Finish preparing first. Expansion comes later.", why: "0 of 13 items confirmed. Nine have no funding.", open: "See the list" },
    rules: {
      title: "When to continue, adapt or stop", note: "Proposed. Not official policy.", safety: "A serious safety concern outweighs every good result.", gap: "Missing evidence does not mean poor performance.",
      columns: {
        continue: { name: "Continue", text: "To the replication phase. This is not national approval.", items: ["All 6 schools complete", "Preparation time falls 20%", "ESD evidence is adequate and positive", "Spending is within the limit", "Every school answers its students", "Operations are viable"] },
        adapt: { name: "Adapt", text: "Fix it, then test again.", items: ["Only 5 schools complete", "Teacher workload is still high", "Evidence is incomplete", "Operating costs exceed the plan", "Any condition needs improvement"] },
        pause: { name: "Pause or stop", text: "Do not expand.", items: ["4 schools or fewer complete", "No sustainable operator", "A serious safety or data concern", "Spending over the limit without authorisation", "Basic needs are not met"] },
      },
      verdict: "What these rules suggest", outcomes: { continue: "Consider the next phase", adapt: "Adapt and test again", pause: "Pause or stop", insufficient: "Not enough evidence to decide" }, reasons: "Reasons", missing: "Not yet reported", missingNote: "A gap in the evidence, not poor performance.", person: "The rules suggest. An accountable person decides.",
    },
    pause: { fewSchools: "Four schools or fewer completed.", noOperator: "There is no viable operating arrangement.", safety: "A safety or data protection concern is unresolved.", overspent: "Spending is over the ceiling without authorisation." },
    adapt: { fiveSchools: "Only five schools completed.", workload: "Preparation time has not fallen by 20%.", thinEvidence: "Not every school has 80% matched evidence.", learning: "Fewer than two competencies show growth.", voice: "Not every school answered its students.", serviceCost: "Operating cost is above the planned RM12,000.", overCeiling: "Spending is over the ceiling, with authorisation.", reserve: "The reserve was used with no approval recorded." },
    gaps: { completed: "Schools that completed", prepCut: "Change in teachers' time", learning: "Competency evidence", adequate: "Adequate evidence in each school", spend: "Spending", responses: "Schools' answers", concerns: "Safety and data concerns", operator: "Operating arrangement" },
    ready: {
      title: "Readiness before Week 1", text: "2 to 4 weeks of preparation, before the 12-week pilot.", funded: "In the budget", line: "Budget line", open: "No funding yet", count: "{n} of {all} confirmed", note: "The RM45,000 does not cover these nine items.",
      items: { schools: "Participating schools", calendar: "Calendar and timetables", orientation: "Teacher orientation", validation: "Curriculum and PBD–ESD validation", baseline: "School baseline", audit: "Audit of existing assets", operator: "Operator", custodian: "Asset custodian", storage: "Storage and operating location", logistics: "Logistics", repair: "Repair and replacement", approval: "Budget approval", privacy: "Research and data protection" },
    },
    stages: {
      title: "Expansion stages", text: "Depends on evidence and approval, not on a date.", need: "{hubs} hubs · {kits} kits", now: "Proposed now", gate: "Condition", note: "Numbers are proposed ranges. A hub is an operating cluster, not a building.",
      items: {
        feasibility: { name: "Feasibility", schools: "6", text: "Test materials, teachers' time and kits.", gate: "The five pilot conditions are met" },
        replication: { name: "Replication", schools: "18–24", text: "Test in different schools.", gate: "Similar results in new schools" },
        validation: { name: "Validation", schools: "48–60", text: "More than one cluster.", gate: "There is a comparison group" },
        regional: { name: "Regional expansion", schools: "150–155", text: "Test at real scale.", gate: "Cost and capacity shown" },
        strategic: { name: "Strategic scenario", schools: "up to 1,500", text: "A model only.", gate: "Not a target" },
      },
    },
    cost: {
      name: "What if fewer students or schools complete?", intro: "Participation divides the same money. Spending changes the money itself.",
      students: "Students taking part", loans: "Schools that complete a loan", spend: "Assumed spending", perStudent: "Full cost for each student", perLoan: "Full cost for each completed loan", perService: "Direct operating cost for each loan", perServiceNote: "RM12,000 ÷ {n}", none: "Cannot be worked out", y: "Full cost for each student", plan: "Plan",
      change: { none: "No change from the plan.", student: "Each student: {n} against the plan.", loan: "Each completed loan: {n} against the plan." },
      reading: { people: "Participation changed. Spending did not, so the same money is divided differently.", money: "Spending changed. Participation is as planned.", both: "Participation and spending both changed.", same: "As planned: 180 students, 6 schools, RM45,000." },
      threshold: "Five schools: adapt. Four or fewer: pause. An acceptable cost for each student has not been agreed.",
      action: { less: "Find out why classes or schools dropped out before judging the cost. Most costs do not fall when fewer students take part.", plan: "Record the real operating cost of each loan from day one." },
      assume: ["Full cost includes development, training, evaluation and buying the kits.", "Direct operating cost is only the cost of running the loans. It does not fall automatically when there are fewer loans.", "The kits can be used after the pilot, but no remaining value is claimed without evidence.", "Every figure is a planning assumption, not actual spending."],
    },
    capacity: {
      name: "How many hubs and kits are needed?", schools: "Schools taking part", perHub: "Schools for each hub", kits: "Kits for each hub", hubs: "hubs", kitsOut: "specialist kits", slots: "possible loans a year", use: "of slots planned", buy: "to buy the kits", run: "of service a year", y: "Loans a year", needed: "Planned", possible: "Possible",
      changed: "{n} schools, {p} for each hub, {k} kits for each hub.", result: { enough: "Capacity is enough, with {s} spare slots for breakdowns and busy times.", exact: "Every slot is needed. There is no room for a breakdown.", short: "{s} schools do not get a turn." },
      threshold: "Each kit gives 10 loans a year: 30 usable weeks, three weeks for each loan.", action: { enough: "Spare slots protect the service. Do not create demand to fill them.", exact: "Add kits, or lower the number of schools for each hub.", short: "Do not start at this scale without more kits or hubs." },
      assume: ["The 30 weeks are already usable weeks, so downtime is not taken off again.", "One planned loan for each school a year.", "RM5,000 for each kit and RM18,000 of service for each hub a year. Not quotations.", "These are only part of the cost. Transport, busy times, distance and school calendars can reduce capacity."],
    },
    life: "When is sharing more viable than owning?", use: "What happens to the cost of each use?", assumptions: "Assumptions",
    lifeAssume: ["Five years. A RM5,000 kit lasts five years, with 10% maintenance a year in both models.", "School-owned: no coordination cost is counted, although a teacher or laboratory must look after the set. The real cost may be higher.", "Shared hubs: RM18,000 of service a year covers coordination and delivery.", "The provider's fee (Model C) has no quotation. It stays an adjustable assumption in the supporting report."],
    five: {
      title: "Five-year calculation audit", years: "Year by year (RM)", label: "An arithmetic check of an earlier path. Not a recommended schedule.", intro: "The RM5.46 million total can be reproduced. The gap from RM3.879 million is three costs that the simplified subtotal did not count.",
      simple: "Simplified subtotal: kits and service", head: ["Year", "Schools", "New", "Hubs", "Existing kits", "New kits", "Kits bought", "Service", "Maintenance", "Basic packs", "Consumables", "Replacement", "Total", "Cumulative"], total: "Total",
      parts: { equipment: "Specialist kits bought", service: "Hub service", maintenance: "Kit maintenance", basic: "Basic packs, once for each school", consumables: "Consumables", replacement: "Kit replacement (five-year life)" },
      sum: "Shared hubs, five years", compare: "On the same unit assumptions, school-owned comes to {own}. This is an illustrative difference, not a saving.", excluded: "Not included: training, evaluation, platform, inflation, storage, insurance, loss, and teachers' or officers' time.", pilot: "Year 1 here is a full year with three kits. It is not the real pilot, which is 12 weeks with two kits and its own budget.",
    },
    cycle: { title: "Learning → Evidence → Action", text: "Students present a recommendation to a school representative. The school answers with a short reason.", answers: [["Implement", "The school will try it."], ["Adapt", "The idea is accepted, with changes."], ["Decline", "A refusal with a reason is learning too."]], note: "Agree the answer date with the school before starting. Success is not the number of recommendations accepted." },
    method: {
      title: "How learning is evaluated", items: ["All 180 students use a kit.", "Sample: about 10 students in each school, 60 in all.", "Before-and-after evidence is matched without names by an appointed evaluator.", "Goal: 8 of 10 complete pairs in every school. Not a statistical sample size.", "Teachers' orientation time is reported separately."],
      limits: "Limits to state", limitItems: ["A before-and-after change does not prove its cause.", "Remote schools go first, so the effects of place and timing are mixed.", "There are only six schools.", "This is not a randomised trial."],
    },
  },
};
