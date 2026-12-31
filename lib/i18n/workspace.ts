import type { Gate, Role } from "../governance";
import type { Dimension, HorizonId, IndicatorId, PilotField, PilotGroup, Reporter } from "../performance";
import type { AreaId } from "../scenario";
import type { Lang } from "./index";

export const VIEWS = ["overview", "performance", "whatif", "governance"] as const;
export type View = (typeof VIEWS)[number];
/** Wording of the four Government views (SPEC 18.27). */
type Words = {
  title: string; subtitle: string; prototype: string; motto: string; promise: string; views: Record<View, string>;
  real: { title: string; text: string; facts: [string, string][] };
  sim: { open: string; close: string; label: string; name: string; text: string };
  overview: {
    testDelay: string;
    horizons: string; kpis: { schools: string; schoolsText: string; met: string; metText: string; use: string; useText: string; cost: string; costText: string };
    areaNames: Record<AreaId, string>; areaText: string;
    simDecision: string; simDecisionText: string; simWhy: string[];
  };
  horizons: Record<HorizonId, { name: string; when: string; text: string }>;
  dimensions: Record<Dimension, string>;
  reporters: Record<Reporter, string>;
  indicators: Record<IndicatorId, { name: string; source: string; target?: string }>;
  perf: {
    title: string; targets: string; head: { indicator: string; baseline: string; target: string; actual: string; trial: string; simulation: string; source: string; reporter: string; horizon: string };
    baselineNone: string; actualNone: string; noTarget: string; notHere: string; at: string; notYet: string; perKit: string; days: string; minutes: string; less: string;
    approach: string; matched: string; hidden: string; points: string; noCause: string;
    detail: string; usage: { title: string; slots: string; loans: string; use: string; met: string; text: string; do: string; doItems: string[]; never: string; separate: string };
    trialLabel: string;
  };
  data: { open: string; title: string; intro: string; groups: Record<PilotGroup, string>; fields: Record<PilotField, string>; fill: string; apply: string; close: string; clear: string; whole: string; over: string; privacy: string; blank: string; empty: string; unreported: string; yes: string; no: string };
  whatif: {
    title: string; intro: string; pick: string; scopes: { pilot: string; expansion: string; lifecycle: string };
    threshold: string; heads: { changed: string; result: string; threshold: string; action: string }; reset: string; play: string; stop: string;
    differ: string; differItems: [string, string][]; audit: string;
  };
  gov: {
    title: string; principle: string; rule: string; kits: string; kitItems: [string, string][]; models: string; modelItems: [string, string, string][]; modelNote: string;
    places: string; placeItems: [string, string][]; placeNote: string; roles: string; roleItems: Record<Role, { name: string; text: string }>; roleNote: string;
    gate: string; gateText: string; gates: Record<Gate, string>; open: string; count: string; fallback: string; steps: string[]; fund: string;
    need: string; conditions: string; budget: string;
  };
};

export const WORKSPACE_TEXT: Record<Lang, Words> = {
  ms: {
    title: "Ruang KPM", subtitle: "Sustainability Command Centre", prototype: "Prototaip. Bukan sistem rasmi KPM. Belum ada pengesahan atau dana KPM.", motto: "Pantau. Jangka. Nilai. Putuskan.", promise: "Bukti lebih baik. Keputusan lebih baik. Nilai awam yang lestari.",
    views: { overview: "Gambaran Strategik", performance: "Prestasi Kelestarian", whatif: "Simulator What-if", governance: "Keputusan dan Tadbir Urus" },
    real: { title: "Perintis belum bermula", text: "Prestasi belum diukur. Dana belum diluluskan.", facts: [["6", "sekolah dicadangkan"], ["±180", "murid dirancang"], ["2", "kit khusus dikongsi"], ["12 minggu", "pelaksanaan"]] },
    sim: { open: "Buka simulasi 1,500 sekolah", close: "Kembali kepada keadaan sebenar", label: "Simulasi ilustrasi — bukan prestasi program sebenar.", name: "1,500 sekolah — senario skala ilustrasi", text: "Semua angka direka untuk menunjukkan cara ruang kerja ini berfungsi. Ia tidak menggambarkan mana-mana program, sekolah atau organisasi." },
    overview: {
      testDelay: "Uji kelewatan",
      horizons: "Garis masa",
      kpis: { schools: "sekolah", schoolsText: "{students} murid, {hubs} hab, {kits} kit", met: "permintaan dipenuhi", metText: "{met} daripada {all}", use: "slot kit digunakan", useText: "{met} daripada {slots}", cost: "kos tahun pertama", costText: "{each} bagi setiap penggunaan dipenuhi" },
      areaNames: { urban: "Bandar", rural: "Luar bandar", remote: "Pedalaman" }, areaText: "Permintaan dipenuhi, {schools} sekolah",
      simDecision: "Cadangan dalam senario ini", simDecisionText: "Teruskan di bandar dan luar bandar. Baiki akses pedalaman sebelum meluaskan.",
      simWhy: ["Jurang utama ialah pedalaman: 87.1% berbanding sasaran cadangan 95%.", "Penggunaan keseluruhan 64.0%, jadi masih ada slot. Semak jadual dan lokasi hab sebelum menambah kit.", "Jika hab tidak berdaya maju di sesuatu kawasan, nilai perkhidmatan penyedia atau LocalConnect."],
    },
    horizons: {
      ready: { name: "Kesediaan", when: "Sebelum Minggu 1", text: "Persediaan 2 hingga 4 minggu." },
      pilot: { name: "Pelaksanaan", when: "Minggu 1–12", text: "Guna kit dan kumpul bukti." },
      decide: { name: "Keputusan", when: "Selepas perintis", text: "Teruskan, ubah suai, jeda atau henti." },
      medium: { name: "Jangka sederhana", when: "Jika bukti menyokong", text: "Uji di lebih banyak sekolah." },
      five: { name: "Ufuk strategik", when: "Lima tahun", text: "Analisis kos sahaja. Bukan ramalan." },
    },
    dimensions: { effectiveness: "Keberkesanan pendidikan", economic: "Kelestarian ekonomi", environment: "Kecekapan alam sekitar dan sumber", equity: "Ekuiti sosial", institution: "Kelestarian institusi" },
    reporters: { evaluator: "Penilai program", schools: "Penyelaras program", partner: "Rakan pelaksana", owner: "Pemilik program" },
    indicators: {
      competency: { name: "Kompetensi kelestarian", source: "Bukti PBD sebelum dan selepas", target: "2 daripada 3 berkembang, selepas instrumen disahkan" },
      completion: { name: "Sekolah yang selesai", source: "Rekod penyelaras", target: "Semua {n} sekolah" },
      voice: { name: "Sekolah menjawab murid", source: "Rekod jawapan sekolah", target: "Semua {n} sekolah" },
      evidence: { name: "Bukti yang lengkap", source: "Sampel 10 murid setiap sekolah", target: "{n}% di setiap sekolah" },
      prepTime: { name: "Masa penyediaan guru", source: "Catatan masa guru", target: "Kurang {n}%" },
      utilisation: { name: "Penggunaan kit dikongsi", source: "Rekod pinjaman", target: "Tiada sasaran tetap" },
      fulfilment: { name: "Permintaan dipenuhi", source: "Rekod permintaan dan pinjaman", target: "Sekurang-kurangnya {n}%" },
      access: { name: "Sokongan asas yang saksama", source: "Senarai semak sekolah", target: "Semua sekolah perintis" },
      onTime: { name: "Penghantaran tepat masa", source: "Rekod penghantaran", target: "Sekurang-kurangnya {n}%" },
      functional: { name: "Alat lengkap dan berfungsi", source: "Semakan terima dan pulang", target: "Sekurang-kurangnya {n}%" },
      inventory: { name: "Ketepatan inventori", source: "Kiraan stok", target: "Sekurang-kurangnya {n}%" },
      spend: { name: "Perbelanjaan perintis", source: "Rekod kewangan", target: "Dalam siling RM50,000" },
      idle: { name: "Tempoh aset tidak digunakan", source: "Rekod pinjaman" },
      serviceable: { name: "Alat boleh digunakan", source: "Rekod pemeriksaan" },
      schoolsPerKit: { name: "Sekolah bagi setiap kit", source: "Rekod pinjaman" },
      maintenance: { name: "Kos penyelenggaraan setahun", source: "Rekod penyelenggaraan" },
      costPerUse: { name: "Kos operasi setiap pinjaman", source: "Rekod kewangan dan pinjaman" },
    },
    perf: {
      title: "Prestasi kelestarian", targets: "Sasaran cadangan, bukan standard rasmi KPM.",
      head: { indicator: "Penunjuk", baseline: "Garis dasar", target: "Sasaran cadangan", actual: "Sebenar", trial: "Percubaan (rekaan)", simulation: "Simulasi (rekaan)", source: "Sumber bukti", reporter: "Dilaporkan oleh", horizon: "Ufuk" },
      baselineNone: "Belum ditetapkan", actualNone: "Belum diukur", noTarget: "Tiada sasaran", notHere: "Tidak berkaitan dalam senario ini", at: "Pada sasaran cadangan", notYet: "Belum mencapai sasaran cadangan", perKit: "{n} sekolah", days: "{n} hari setahun", minutes: "{n} minit setiap pelajaran", less: "Kurang {n}%",
      approach: "TP Sains tidak ditukar menjadi tahap ESD.",
      matched: "{n} murid berpadanan", hidden: "Kurang daripada lima murid berpadanan. Angka kumpulan disembunyikan.", points: "mata peratusan", noCause: "Tanpa kumpulan perbandingan, perubahan tidak membuktikan puncanya.",
      detail: "Prestasi sumber terperinci",
      usage: { title: "Mengapa 100% bermakna tiada ruang kelewatan", slots: "pinjaman yang mungkin", loans: "pinjaman dirancang", use: "slot digunakan", met: "permintaan dipenuhi", text: "Setiap pinjaman sudah digunakan. Hanya tiga minggu terakhir boleh menampung kelewatan.", do: "Tindakan yang dicadangkan", doItems: ["Dahulukan sekolah pedalaman dalam jadual.", "Sediakan alat ganti untuk bahagian yang mudah rosak.", "Rekod masa sebenar untuk hantar, semak dan baiki.", "Atur akses fasiliti melalui LocalConnect sebagai sandaran."], never: "Jika penggunaan rendah, jangan jana permintaan semata-mata untuk menaikkannya.", separate: "Kapasiti ini dikira dengan 10% masa henti." },
      trialLabel: "Data percubaan rekaan. Bukan prestasi sebenar.",
    },
    data: {
      open: "Kemas Kini Data Perintis", title: "Kemas Kini Data Perintis", intro: "Cuba aliran kerja dengan angka agregat rekaan. Borang ini berasingan daripada simulator.",
      groups: { reach: "Jangkauan", learning: "Pembelajaran", workload: "Beban kerja guru (minit setiap pelajaran, median)", service: "Perkhidmatan alat", money: "Perbelanjaan", conditions: "Syarat keselamatan dan operasi" },
      fields: {
        schools: "Sekolah peserta", supported: "Sekolah menerima sokongan asas", students: "Murid terlibat", completed: "Sekolah selesai pembelajaran dengan kit", responses: "Sekolah yang menjawab murid dengan sebab", adequate: "Sekolah dengan sekurang-kurangnya 80% bukti berpadanan", sampled: "Murid dalam sampel", matched: "Lengkap sebelum dan selepas",
        systemsBefore: "Pemikiran sistem, sebelum", systemsAfter: "Pemikiran sistem, selepas", criticalBefore: "Pemikiran kritis, sebelum", criticalAfter: "Pemikiran kritis, selepas", integratedBefore: "Penyelesaian masalah bersepadu, sebelum", integratedAfter: "Penyelesaian masalah bersepadu, selepas",
        prepBefore: "Masa median, pelajaran setara", prepAfter: "Masa median, semasa perintis", prepCut: "Median pengurangan setiap guru (%). Negatif jika bertambah", training: "Orientasi setiap guru (minit), dilapor berasingan", slots: "Slot pinjaman tersedia", requests: "Permintaan", fulfilled: "Pinjaman dipenuhi", onTime: "Dihantar tepat masa", functional: "Diterima lengkap dan berfungsi", listed: "Item dalam rekod", found: "Item ditemui semasa kiraan", spend: "Perbelanjaan sebenar (RM)", service: "Daripadanya, kos operasi pinjaman (RM)", authorised: "Penggunaan simpanan atau lebihan dibenarkan?", concerns: "Isu keselamatan atau data yang belum selesai", operator: "Susunan operasi berdaya maju?",
      },
      fill: "Isi contoh rekaan", apply: "Papar dalam prestasi", close: "Tutup", clear: "Padam data percubaan", whole: "Masukkan nombor bulat, 0 atau lebih.", over: "Tidak boleh melebihi “{field}”.", privacy: "Jangan masukkan data sebenar, nama sekolah atau maklumat murid. Tiada apa-apa disimpan atau dihantar; angka hilang apabila halaman dimuat semula.", blank: "Biarkan kosong jika belum dilaporkan. Kosong bukan sifar.", empty: "Isi sekurang-kurangnya satu angka.", unreported: "Belum dilaporkan", yes: "Ya", no: "Tidak",
    },
    whatif: {
      title: "Simulator What-if", intro: "Satu soalan, satu graf, satu tindakan. Semua angka ialah andaian.", pick: "Pilih soalan", scopes: { pilot: "Perintis", expansion: "Program diperluas", lifecycle: "Kitar hayat" },
      threshold: "Titik sama", heads: { changed: "Apa yang berubah", result: "Kesan yang diunjurkan", threshold: "Had yang terlibat", action: "Tindakan untuk dipertimbangkan" }, reset: "Kembali kepada andaian asal", play: "Gerakkan graf", stop: "Henti",
      differ: "Lima perkara yang berbeza",
      differItems: [["Jumlah perbelanjaan terendah", "Berapa wang keluar."], ["Kos terendah setiap penggunaan", "Berapa nilai diperoleh daripada setiap penggunaan sebenar."], ["Keberkesanan pendidikan", "Adakah murid belajar. Belum diukur."], ["Akses saksama", "Siapa yang masih tertinggal."], ["Kebolehpercayaan perkhidmatan", "Adakah alat tiba, lengkap dan berfungsi."]],
      audit: "Audit aset diperlukan dahulu, jadi tiada unjuran penjimatan diberikan.",
    },
    gov: {
      title: "Keputusan dan tadbir urus", principle: "Kerajaan menetapkan hasil. Pengendali menyampaikan perkhidmatan. Guru memberi tumpuan kepada pengajaran.", rule: "Tiada aset tanpa model operasi. Tiada pelaburan tanpa akauntabiliti kitar hayat.",
      kits: "Dua cara melengkapkan sekolah", kitItems: [["KitDirect", "Alat asas yang kerap digunakan. Model A diutamakan."], ["KitShare", "Alat mahal yang jarang digunakan. Model B dan C akan dinilai."]],
      models: "KitDirect, KitShare dan tiga model pemilikan", modelItems: [["A", "Milik sekolah", "Risiko: alat terbiar atau rosak."], ["B", "Milik kerajaan, dikongsi", "Risiko: kos perkhidmatan dan kapasiti."], ["C", "Milik penyedia", "Risiko: yuran dan syarat kontrak."]], modelNote: "Tiada model yang automatik lebih baik. Kos rendah sahaja bukan sebab memilih milik sekolah.",
      places: "Lokasi berasingan daripada pemilikan", placeItems: [["Dihoskan kerajaan", "PKG atau Hab STEM boleh digunakan. Tidak wajib."], ["Dihoskan penyedia", "Sesuai jika lebih cekap dan memenuhi syarat."], ["Hibrid", "Dibahagi mengikut kawasan."]], placeNote: "Aset kerajaan yang disimpan di luar masih perlu kebenaran dan penjaga.",
      roles: "Siapa bertanggungjawab", roleItems: { owner: { name: "Pemilik program", text: "Menetapkan hasil dan membuat keputusan." }, funder: { name: "Rakan pembiaya", text: "Membiayai alat atau akses." }, custodian: { name: "Pemilik aset dan penjaga", text: "Menjaga rekod dan aset." }, partner: { name: "Rakan pelaksana", text: "Menghantar, menyemak dan membaiki alat." }, schools: { name: "Sekolah peserta", text: "Meminjam, menggunakan dan memulangkan alat." } }, roleNote: "Tiada organisasi telah dilantik. Tugas ini tidak diserahkan kepada pegawai PKG atau guru.",
      gate: "Semakan sebelum membeli alat tambahan", gateText: "Sahkan semua lapan perkara dahulu.", gates: { location: "Lokasi operasi", custody: "Penjaga aset", partner: "Rakan pelaksana", logistics: "Dana logistik", maintenance: "Dana penyelenggaraan", capacity: "Keupayaan operasi", standards: "Piawaian perkhidmatan", approval: "Kelulusan kewangan dan perolehan" }, open: "Belum disahkan", count: "{n} daripada {all} disahkan", fallback: "Jika syarat tidak dipenuhi", steps: ["Model B tidak berdaya maju: nilai Model C.", "Kedua-duanya tidak berdaya maju: guna alat sedia ada dan LocalConnect."], fund: "Pengendali dan logistik RM10,000 ialah anggaran. Ia perlu disahkan dengan pasaran dan tidak membiayai pasukan sepenuh masa.",
      need: "Keperluan yang ingin dijawab", conditions: "Apa yang masih perlu dibuktikan", budget: "Perintis: pengalaman murid, belanjawan dan soalan yang dijawab",
    },
  },
  en: {
    title: "KPM Workspace", subtitle: "Sustainability Command Centre", prototype: "Prototype. Not an official KPM system. No KPM endorsement or funding yet.", motto: "Monitor. Anticipate. Evaluate. Decide.", promise: "Better evidence. Better decisions. Sustainable public value.",
    views: { overview: "Strategic Overview", performance: "Sustainability Performance", whatif: "What-if Simulator", governance: "Decisions and Governance" },
    real: { title: "Pilot not commenced", text: "Performance has not been measured. Funding has not been approved.", facts: [["6", "proposed schools"], ["±180", "planned students"], ["2", "shared specialist kits"], ["12 weeks", "of delivery"]] },
    sim: { open: "Open the 1,500-school simulation", close: "Return to the actual position", label: "Illustrative simulation — not actual programme performance.", name: "1,500 schools — illustrative scale scenario", text: "Every figure is invented to show how this workspace would be used. It describes no programme, school or organisation." },
    overview: {
      testDelay: "Test a delay",
      horizons: "Timeline",
      kpis: { schools: "schools", schoolsText: "{students} students, {hubs} hubs, {kits} kits", met: "of requests met", metText: "{met} of {all}", use: "of kit slots used", useText: "{met} of {slots}", cost: "first-year cost", costText: "{each} for each fulfilled use" },
      areaNames: { urban: "Urban", rural: "Rural", remote: "Remote" }, areaText: "Requests met, {schools} schools",
      simDecision: "Recommendation in this scenario", simDecisionText: "Continue in urban and rural areas. Fix remote access before scaling.",
      simWhy: ["The main gap is remote schools: 87.1% against a proposed target of 95%.", "Overall use is 64.0%, so there are spare slots. Review schedules and hub locations before adding kits.", "Where a hub is not viable, evaluate a provider's service or LocalConnect."],
    },
    horizons: {
      ready: { name: "Readiness", when: "Before Week 1", text: "2 to 4 weeks of preparation." },
      pilot: { name: "Delivery", when: "Weeks 1–12", text: "Use the kits and gather evidence." },
      decide: { name: "Decision", when: "After the pilot", text: "Continue, adapt, pause or stop." },
      medium: { name: "Medium term", when: "If evidence supports it", text: "Test in more schools." },
      five: { name: "Strategic horizon", when: "Five years", text: "Cost analysis only. Not a forecast." },
    },
    dimensions: { effectiveness: "Educational effectiveness", economic: "Economic sustainability", environment: "Environmental and resource efficiency", equity: "Social equity", institution: "Institutional sustainability" },
    reporters: { evaluator: "Programme evaluator", schools: "Programme coordinator", partner: "Implementation partner", owner: "Programme owner" },
    indicators: {
      competency: { name: "Sustainability competencies", source: "PBD evidence, before and after", target: "2 of 3 show growth, once the instruments are validated" },
      completion: { name: "Schools that complete", source: "Programme coordinator's record", target: "All {n} schools" },
      voice: { name: "Schools answer students", source: "Record of schools' answers", target: "All {n} schools" },
      evidence: { name: "Complete evidence", source: "Sample of 10 students a school", target: "{n}% in every school" },
      prepTime: { name: "Teachers' preparation time", source: "Teachers' time record", target: "{n}% less" },
      utilisation: { name: "Shared-kit utilisation", source: "Loan records", target: "No fixed target" },
      fulfilment: { name: "Demand fulfilment", source: "Request and loan records", target: "At least {n}%" },
      access: { name: "Equitable essential support", source: "School checklist", target: "All pilot schools" },
      onTime: { name: "On-time delivery", source: "Delivery records", target: "At least {n}%" },
      functional: { name: "Equipment complete and functional", source: "Delivery and return checks", target: "At least {n}%" },
      inventory: { name: "Inventory accuracy", source: "Regular stock count", target: "At least {n}%" },
      spend: { name: "Pilot expenditure", source: "Programme financial records", target: "Within the RM50,000 ceiling" },
      idle: { name: "Time assets sit idle", source: "Loan records" },
      serviceable: { name: "Equipment fit for use", source: "Inspection records" },
      schoolsPerKit: { name: "Schools served by each kit", source: "Loan records" },
      maintenance: { name: "Maintenance cost a year", source: "Maintenance records" },
      costPerUse: { name: "Operating cost for each loan", source: "Financial and loan records" },
    },
    perf: {
      title: "Sustainability performance", targets: "Proposed targets, not official KPM standards.",
      head: { indicator: "Indicator", baseline: "Baseline", target: "Proposed target", actual: "Actual", trial: "Trial (invented)", simulation: "Simulated (invented)", source: "Evidence source", reporter: "Reported by", horizon: "Horizon" },
      baselineNone: "Not yet established", actualNone: "Not yet measured", noTarget: "No target", notHere: "Not relevant in this scenario", at: "At the proposed target", notYet: "Not yet at the proposed target", perKit: "{n} schools", days: "{n} days a year", minutes: "{n} minutes a lesson", less: "{n}% less",
      approach: "A Science TP is not converted into an ESD level.",
      matched: "{n} matched students", hidden: "Fewer than five matched students. Group figures are hidden.", points: "percentage points", noCause: "Without a comparison group, a change does not prove its cause.",
      detail: "Detailed resource performance",
      usage: { title: "Why 100% means there is no room for delay", slots: "loans possible", loans: "planned loans", use: "of slots used", met: "of requests met", text: "Every loan is taken. Only the last three weeks can absorb a delay.", do: "Recommended response", doItems: ["Put remote schools first in the timetable.", "Hold spares for the parts most likely to fail.", "Record the real time for delivery, checks and repairs.", "Arrange facility access through LocalConnect as a fallback."], never: "If use is ever low, do not generate requests just to raise it.", separate: "This capacity allows for 10% downtime." },
      trialLabel: "Invented trial data. Not actual performance.",
    },
    data: {
      open: "Update Pilot Data", title: "Update Pilot Data", intro: "Try the workflow with invented aggregate figures. This form is separate from the simulator.",
      groups: { reach: "Reach", learning: "Learning", workload: "Teacher workload (minutes a lesson, median)", service: "Equipment service", money: "Spending", conditions: "Safety and operating conditions" },
      fields: {
        schools: "Participating schools", supported: "Schools with essential support", students: "Students reached", completed: "Schools that completed learning with the kit", responses: "Schools that answered students with reasons", adequate: "Schools with at least 80% matched evidence", sampled: "Students in the sample", matched: "Complete before and after",
        systemsBefore: "Systems thinking, before", systemsAfter: "Systems thinking, after", criticalBefore: "Critical thinking, before", criticalAfter: "Critical thinking, after", integratedBefore: "Integrated problem-solving, before", integratedAfter: "Integrated problem-solving, after",
        prepBefore: "Median time, comparable lesson", prepAfter: "Median time, during the pilot", prepCut: "Median reduction for each teacher (%). Negative if it rose", training: "Orientation for each teacher (minutes), reported separately", slots: "Loan slots available", requests: "Requests", fulfilled: "Loans fulfilled", onTime: "Delivered on time", functional: "Received complete and working", listed: "Items on record", found: "Items found in the count", spend: "Actual spending (RM)", service: "Of which, cost of running loans (RM)", authorised: "Use of the reserve or overspend authorised?", concerns: "Unresolved safety or data concerns", operator: "Viable operating arrangement?",
      },
      fill: "Fill in the invented example", apply: "Show in performance", close: "Close", clear: "Remove the trial data", whole: "Enter a whole number, 0 or more.", over: "Cannot be more than “{field}”.", privacy: "Do not enter real data, school names or student information. Nothing is saved or sent; the figures disappear when the page is reloaded.", blank: "Leave a box empty if it has not been reported. Empty is not zero.", empty: "Fill in at least one figure.", unreported: "Not reported", yes: "Yes", no: "No",
    },
    whatif: {
      title: "What-if Simulator", intro: "One question, one graph, one action. Every figure is an assumption.", pick: "Choose a question", scopes: { pilot: "Pilot", expansion: "Expanded programme", lifecycle: "Lifecycle" },
      threshold: "Equal cost", heads: { changed: "What changed", result: "Projected consequence", threshold: "Threshold affected", action: "Action to consider" }, reset: "Return to the original assumption", play: "Move the graph", stop: "Stop",
      differ: "Five different things",
      differItems: [["Lowest total spending", "How much money goes out."], ["Lowest cost for each use", "What each real use costs."], ["Educational effectiveness", "Whether students learn. Not yet measured."], ["Equitable access", "Who is still left out."], ["Service reliability", "Whether equipment arrives complete and working."]],
      audit: "An asset audit is needed first, so no savings projection is given.",
    },
    gov: {
      title: "Decisions and governance", principle: "Government specifies the outcomes. The operator delivers the service. Teachers focus on teaching.", rule: "No asset without an operating model. No investment without lifecycle accountability.",
      kits: "Two ways to equip schools", kitItems: [["KitDirect", "Basic equipment used often. Model A is preferred."], ["KitShare", "Costly equipment used rarely. Models B and C will be evaluated."]],
      models: "KitDirect, KitShare and three ownership models", modelItems: [["A", "School-owned", "Risks: idle or worn-out equipment."], ["B", "Government-owned, shared", "Risks: service cost and capacity."], ["C", "Provider-owned", "Risks: fees and contract terms."]], modelNote: "No model is automatically better. A low cost alone is not a reason to choose school ownership.",
      places: "Location is separate from ownership", placeItems: [["Government-hosted", "A PKG or Hab STEM could be used. Not required."], ["Provider-hosted", "Suitable if more efficient and requirements are met."], ["Hybrid", "Shared between areas."]], placeNote: "Government assets kept elsewhere still need permission and a custodian.",
      roles: "Who is responsible", roleItems: { owner: { name: "Programme owner", text: "Sets the outcomes and decides." }, funder: { name: "Funding partner", text: "Pays for equipment or access." }, custodian: { name: "Asset owner and custodian", text: "Looks after records and assets." }, partner: { name: "Implementation partner", text: "Delivers, checks and repairs equipment." }, schools: { name: "Participating schools", text: "Borrow, use and return equipment." } }, roleNote: "No organisation has been appointed. This work does not pass to PKG officers or teachers.",
      gate: "Checks before buying more equipment", gateText: "Confirm all eight items first.", gates: { location: "Operating location", custody: "Asset custodian", partner: "Implementation partner", logistics: "Logistics funding", maintenance: "Maintenance funding", capacity: "Operating capacity", standards: "Service standards", approval: "Financial and procurement approval" }, open: "Not confirmed", count: "{n} of {all} confirmed", fallback: "If the gate is not met", steps: ["Model B is not viable: evaluate Model C.", "Neither is viable: use existing equipment and LocalConnect."], fund: "The RM10,000 for the operator and logistics is an estimate. It needs market validation and cannot fund a full-time team.",
      need: "The need this answers", conditions: "What still has to be shown", budget: "The pilot: what students do, the budget and the questions it answers",
    },
  },
};
