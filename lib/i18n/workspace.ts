import type { Gate, Role } from "../governance";
import type { Dimension, HorizonId, IndicatorId, PilotField, PilotGroup, Reporter } from "../performance";
import type { AreaId } from "../scenario";
import type { Question } from "../whatif";
import type { Lang } from "./index";

export const VIEWS = ["overview", "performance", "whatif", "governance"] as const;
export type View = (typeof VIEWS)[number];
type Reading = { changed: string; result: { aLower: string; equal: string; bLower: string }; threshold: string; action: { aLower: string; equal: string; bLower: string } };
/** Wording of the four Government views (SPEC 18.27). */
type Words = {
  title: string; motto: string; promise: string; views: Record<View, string>;
  real: { title: string; text: string; facts: [string, string][] };
  sim: { open: string; close: string; label: string; name: string; text: string };
  overview: {
    decision: string; decisionText: string; ask: string; attention: string; items: { title: string; text: string; view: View; open: string }[];
    horizons: string; kpis: { schools: string; schoolsText: string; met: string; metText: string; use: string; useText: string; cost: string; costText: string };
    areas: string; areaNames: Record<AreaId, string>; areaText: string; target: string; trend: string; trendText: string; series: { met: string; use: string }; quarter: string;
    simDecision: string; simDecisionText: string; simWhy: string[];
  };
  horizons: Record<HorizonId, { name: string; when: string; text: string }>;
  dimensions: Record<Dimension, string>;
  reporters: Record<Reporter, string>;
  indicators: Record<IndicatorId, { name: string; source: string; target?: string }>;
  perf: {
    title: string; intro: string; targets: string; head: { indicator: string; baseline: string; target: string; actual: string; trial: string; simulation: string; source: string; reporter: string; horizon: string };
    baselineNone: string; actualNone: string; noTarget: string; notHere: string; at: string; notYet: string; perKit: string; days: string; minutes: string; less: string;
    learning: string; learningText: string; approach: string; learningHead: [string, string, string, string]; matched: string; complete: string; hidden: string; points: string; noCause: string;
    detail: string; usage: { title: string; slots: string; loans: string; use: string; met: string; text: string; do: string; doItems: string[]; never: string; separate: string };
    trialLabel: string;
  };
  data: { open: string; title: string; intro: string; groups: Record<PilotGroup, string>; fields: Record<PilotField, string>; fill: string; apply: string; close: string; clear: string; whole: string; over: string; privacy: string };
  whatif: {
    title: string; intro: string; pick: string; questions: Record<Question, { name: string; axis: string; unit: string; y: string; a: string; b: string; now: string; reading: Reading }>;
    threshold: string; heads: { changed: string; result: string; threshold: string; action: string }; reset: string;
    costs: string; costsText: string; differ: string; differItems: [string, string][]; audit: string; full: string;
  };
  gov: {
    title: string; principle: string; rule: string; kits: string; kitItems: [string, string][]; models: string; modelItems: [string, string, string][]; modelNote: string;
    places: string; placeItems: [string, string][]; placeNote: string; roles: string; roleItems: Record<Role, { name: string; text: string }>; roleNote: string;
    gate: string; gateText: string; gates: Record<Gate, string>; open: string; count: string; fallback: string; steps: string[]; fund: string;
    options: string; need: string; conditions: string; contract: string; budget: string;
  };
};

export const WORKSPACE_TEXT: Record<Lang, Words> = {
  ms: {
    title: "Ruang Kerja Kerajaan", motto: "Pantau. Jangka. Nilai. Putuskan.", promise: "Bukti lebih baik. Keputusan lebih baik. Nilai awam yang lestari.",
    views: { overview: "Gambaran Strategik", performance: "Prestasi Kelestarian", whatif: "Simulator What-if", governance: "Keputusan dan Tadbir Urus" },
    real: { title: "Perintis yang dicadangkan belum bermula", text: "Prestasi sebenar belum diukur. Peruntukan belum diluluskan.", facts: [["12", "sekolah dicadangkan"], ["360", "murid dirancang"], ["RM50,000", "belanjawan sementara"], ["12 bulan", "tempoh dicadangkan"]] },
    sim: { open: "Buka simulasi 1,500 sekolah", close: "Kembali kepada keadaan sebenar", label: "Simulasi ilustrasi — bukan prestasi program sebenar.", name: "1,500 sekolah — senario skala ilustrasi", text: "Semua angka direka untuk menunjukkan cara ruang kerja ini berfungsi. Ia tidak menggambarkan mana-mana program, sekolah atau organisasi." },
    overview: {
      decision: "Keputusan yang wajar sekarang", decisionText: "Sediakan perintis bersyarat. Peluasan belum wajar.", ask: "Bukti belum mencukupi untuk menuntut kesan. Keputusan dibuat oleh pihak yang bertanggungjawab, bukan sistem ini.",
      attention: "Perlu perhatian pengurusan",
      items: [
        { title: "0 daripada 8 syarat operasi disahkan", text: "Jangan beli alat khusus tambahan sebelum kelapan-lapan syarat jelas.", view: "governance", open: "Lihat syarat" },
        { title: "Garis dasar pembelajaran belum ada", text: "Panduan PBD–ESD perlu disahkan sebelum sasaran ditetapkan.", view: "performance", open: "Lihat penunjuk" },
        { title: "Dua kit dijangka digunakan 66.7%", text: "Semua 12 permintaan masih boleh dipenuhi. Ini bukan kegagalan.", view: "performance", open: "Lihat maksudnya" },
      ],
      horizons: "Empat ufuk masa",
      kpis: { schools: "sekolah", schoolsText: "{students} murid, {hubs} hab, {kits} kit", met: "permintaan dipenuhi", metText: "{met} daripada {all}", use: "slot kit digunakan", useText: "{met} daripada {slots}", cost: "kos tahun pertama", costText: "{each} bagi setiap penggunaan dipenuhi" },
      areas: "Siapa yang mendapat alat apabila memerlukannya?", areaNames: { urban: "Bandar", rural: "Luar bandar", remote: "Pedalaman" }, areaText: "Permintaan dipenuhi, {schools} sekolah", target: "Sasaran cadangan {n}%",
      trend: "Penggunaan meningkat sepanjang tahun", trendText: "Terkumpul sehingga setiap suku tahun, peratus", series: { met: "Permintaan dipenuhi", use: "Slot kit digunakan" }, quarter: "S{n}",
      simDecision: "Cadangan dalam senario ini", simDecisionText: "Teruskan di bandar dan luar bandar. Baiki akses pedalaman sebelum meluaskan.",
      simWhy: ["Jurang utama ialah pedalaman: 87.1% berbanding sasaran cadangan 95%.", "Penggunaan keseluruhan 71.1%, jadi semak jadual dan lokasi hab dahulu sebelum menambah kit.", "Jika hab tidak berdaya maju di sesuatu kawasan, nilai perkhidmatan penyedia atau LocalConnect."],
    },
    horizons: {
      short: { name: "Jangka pendek", when: "0–3 bulan", text: "Kesediaan, audit aset, garis dasar dan kebolehlaksanaan operasi." },
      medium: { name: "Jangka sederhana", when: "4–12 bulan", text: "Perintis, pembelajaran, beban kerja, akses alat dan perbelanjaan." },
      long: { name: "Jangka panjang", when: "1–5 tahun", text: "Penggunaan berterusan, kos kitar hayat dan keupayaan institusi." },
      strategic: { name: "Ufuk strategik", when: "5–10 tahun", text: "Penggantian, strategi pemilikan, komitmen perkhidmatan dan kemungkinan peluasan." },
    },
    dimensions: { effectiveness: "Keberkesanan pendidikan", economic: "Kelestarian ekonomi", environment: "Kecekapan alam sekitar dan sumber", equity: "Ekuiti sosial", institution: "Kelestarian institusi" },
    reporters: { evaluator: "Penilai program", schools: "Penyelaras program", partner: "Rakan pelaksana", owner: "Pemilik program" },
    indicators: {
      competency: { name: "Perkembangan kompetensi kelestarian", source: "Evidens PBD berpadanan, dipetakan kepada kompetensi ESD terpilih", target: "Dipersetujui selepas pengesahan instrumen dan pentaksiran garis dasar" },
      prepTime: { name: "Masa penyediaan guru", source: "Log masa ringkas bagi sampel guru", target: "Kurang {n}%" },
      utilisation: { name: "Penggunaan kit dikongsi", source: "Rekod pinjaman", target: "Sekurang-kurangnya {n}%, tertakluk pada semakan kapasiti dan permintaan" },
      fulfilment: { name: "Permintaan dipenuhi", source: "Rekod permintaan dan pinjaman", target: "Sekurang-kurangnya {n}%" },
      access: { name: "Sokongan asas yang saksama", source: "Senarai semak sekolah peserta", target: "Semua sekolah perintis" },
      onTime: { name: "Penghantaran tepat masa", source: "Rekod penghantaran", target: "Sekurang-kurangnya {n}%" },
      functional: { name: "Alat lengkap dan berfungsi", source: "Pemeriksaan semasa terima dan pulang", target: "Sekurang-kurangnya {n}%" },
      inventory: { name: "Ketepatan inventori", source: "Kiraan stok berkala", target: "Sekurang-kurangnya {n}%" },
      spend: { name: "Perbelanjaan perintis", source: "Rekod kewangan program", target: "Dalam had sementara RM50,000" },
      idle: { name: "Tempoh aset tidak digunakan", source: "Rekod pinjaman" },
      serviceable: { name: "Alat boleh digunakan", source: "Rekod pemeriksaan" },
      schoolsPerKit: { name: "Sekolah bagi setiap kit", source: "Rekod pinjaman" },
      maintenance: { name: "Kos penyelenggaraan setahun", source: "Rekod penyelenggaraan" },
      costPerUse: { name: "Kos setiap penggunaan dipenuhi", source: "Rekod kewangan dan pinjaman" },
    },
    perf: {
      title: "Prestasi kelestarian", intro: "Lima dimensi, tanpa skor keseluruhan. Penunjuk yang belum diukur dibiarkan kosong.", targets: "Sasaran perancangan yang dicadangkan, bukan standard rasmi KPM.",
      head: { indicator: "Penunjuk", baseline: "Garis dasar", target: "Sasaran cadangan", actual: "Sebenar", trial: "Percubaan (rekaan)", simulation: "Simulasi (rekaan)", source: "Sumber bukti", reporter: "Dilaporkan oleh", horizon: "Ufuk" },
      baselineNone: "Belum ditetapkan", actualNone: "Belum diukur", noTarget: "Tiada sasaran", notHere: "Tidak berkaitan dalam senario ini", at: "Pada sasaran cadangan", notYet: "Belum mencapai sasaran cadangan", perKit: "{n} sekolah", days: "{n} hari setahun", minutes: "{n} minit setiap pelajaran", less: "Kurang {n}%",
      learning: "Perkembangan kompetensi", learningText: "Bahagian murid yang menunjukkan kriteria yang dipersetujui, dalam kerja murid yang sama sebelum dan selepas.", approach: "Pendekatan: evidens PBD berpadanan yang dipetakan kepada kompetensi ESD terpilih. TP Sains tidak ditukar menjadi tahap ESD.",
      learningHead: ["Kompetensi", "Sebelum", "Selepas", "Perubahan"], matched: "{n} murid berpadanan", complete: "{n}% evidens lengkap", hidden: "Kurang daripada lima murid berpadanan. Angka kumpulan disembunyikan.", points: "mata peratusan", noCause: "Tanpa kumpulan perbandingan, perubahan tidak membuktikan puncanya.",
      detail: "Prestasi sumber terperinci",
      usage: { title: "Mengapa 66.7% bukan kegagalan", slots: "slot pinjaman setahun, dua kit", loans: "pinjaman dirancang", use: "slot digunakan", met: "permintaan dipenuhi", text: "Dua penunjuk ini berbeza. Kapasiti lebihan mungkin memberi kelonggaran, tetapi nilainya perlu disahkan dengan corak permintaan, masa henti dan kos sebenar.", do: "Tindakan yang dicadangkan", doItems: ["Semak permintaan sebenar.", "Teliti jadual dan liputan kawasan.", "Pertimbangkan sama ada bilangan kit sesuai.", "Nilai produktiviti aset dan daya tahan perkhidmatan."], never: "Jangan jana permintaan semata-mata untuk mencapai 70%.", separate: "Dua kit perintis ini berasingan daripada perbandingan kitar hayat tiga kit." },
      trialLabel: "Data percubaan rekaan. Bukan prestasi sebenar.",
    },
    data: {
      open: "Kemas Kini Data Perintis", title: "Kemas Kini Data Perintis", intro: "Cuba aliran kerja dengan angka agregat rekaan. Borang ini berasingan daripada simulator.",
      groups: { reach: "Jangkauan", learning: "Pembelajaran", workload: "Beban kerja guru (minit setiap pelajaran)", service: "Perkhidmatan alat", money: "Perbelanjaan" },
      fields: {
        schools: "Sekolah peserta", supported: "Sekolah menerima sokongan asas", students: "Murid terlibat", activities: "Aktiviti selesai", sampled: "Murid dalam sampel", matched: "Lengkap sebelum dan selepas",
        systemsBefore: "Pemikiran sistem, sebelum", systemsAfter: "Pemikiran sistem, selepas", criticalBefore: "Pemikiran kritis, sebelum", criticalAfter: "Pemikiran kritis, selepas", integratedBefore: "Penyelesaian masalah bersepadu, sebelum", integratedAfter: "Penyelesaian masalah bersepadu, selepas",
        prepBefore: "Masa penyediaan, sebelum", prepAfter: "Masa penyediaan, semasa perintis", slots: "Slot pinjaman tersedia", requests: "Permintaan", fulfilled: "Pinjaman dipenuhi", onTime: "Dihantar tepat masa", functional: "Diterima lengkap dan berfungsi", listed: "Item dalam rekod", found: "Item ditemui semasa kiraan", spend: "Perbelanjaan (RM)",
      },
      fill: "Isi contoh rekaan", apply: "Papar dalam prestasi", close: "Tutup", clear: "Padam data percubaan", whole: "Masukkan nombor bulat, 0 atau lebih.", over: "Tidak boleh melebihi “{field}”.", privacy: "Jangan masukkan data sebenar, nama sekolah atau maklumat murid. Tiada apa-apa disimpan atau dihantar; angka hilang apabila halaman dimuat semula.",
    },
    whatif: {
      title: "Simulator What-if", intro: "Satu soalan, satu andaian, satu graf. Dua belas sekolah, lima tahun, angka ilustrasi.", pick: "Soalan",
      questions: {
        service: {
          name: "Pada kos perkhidmatan berapakah berkongsi lebih murah?", axis: "Kos perkhidmatan setahun, Model B", unit: "RM", y: "Jumlah kos lima tahun", a: "A. Milik sekolah", b: "B. Dikongsi", now: "Andaian asal {x}",
          reading: { changed: "Kos perkhidmatan Model B ialah {x} setahun. Andaian lain tetap.", result: { aLower: "Model B {gap} lebih mahal daripada A dalam lima tahun.", equal: "Kedua-dua model sama kosnya dalam lima tahun.", bLower: "Model B {gap} lebih murah daripada A dalam lima tahun. Ini perbezaan ilustrasi, bukan penjimatan." }, threshold: "Titik pulang modal ialah {t} setahun.", action: { aLower: "Dapatkan kos perkhidmatan sebenar daripada pasaran sebelum memilih B. Jangan pilih A atas sebab kos sahaja.", equal: "Kos tidak lagi menentukan. Bandingkan akses, kebolehpercayaan dan risiko aset terbiar.", bLower: "Sahkan bahawa kos ini cukup untuk logistik dan penyelenggaraan yang boleh dipercayai." } },
        },
        uses: {
          name: "Berapa banyak lagi penggunaan supaya berkongsi lebih berbaloi?", axis: "Penggunaan setara tambahan di bawah Model B, berbanding A", unit: "%", y: "Kos setiap penggunaan dipenuhi", a: "A. Milik sekolah", b: "B. Dikongsi", now: "Andaian asal {x}",
          reading: { changed: "Model B memenuhi {x} lebih banyak penggunaan setara daripada A.", result: { aLower: "Setiap penggunaan masih {gap} lebih mahal di bawah B.", equal: "Kos setiap penggunaan adalah sama.", bLower: "Setiap penggunaan {gap} lebih murah di bawah B. Jumlah perbelanjaan B masih lebih tinggi." }, threshold: "B perlu lebih daripada {t} penggunaan setara tambahan. Had ini bergantung pada andaian penggunaan A; ia bukan had sejagat.", action: { aLower: "Audit penggunaan alat yang sudah ada di sekolah. Uji permintaan sebenar dalam perintis.", equal: "Semak sama ada permintaan sebenar melepasi tahap ini.", bLower: "Sahkan bahawa penggunaan tambahan itu perlu untuk pembelajaran, bukan dijana untuk mencapai KPI." } },
        },
      },
      threshold: "Titik sama", heads: { changed: "Apa yang berubah", result: "Kesan yang diunjurkan", threshold: "Had yang terlibat", action: "Tindakan untuk dipertimbangkan" }, reset: "Kembali kepada andaian asal",
      costs: "Jumlah kos kitar hayat, andaian asal", costsText: "12 sekolah. Angka ilustrasi, bukan sebut harga.", differ: "Lima perkara yang berbeza",
      differItems: [["Jumlah perbelanjaan terendah", "Berapa wang keluar."], ["Kos terendah setiap penggunaan", "Berapa nilai diperoleh daripada setiap penggunaan sebenar."], ["Keberkesanan pendidikan", "Adakah murid belajar. Belum diukur."], ["Akses saksama", "Siapa yang masih tertinggal."], ["Kebolehpercayaan perkhidmatan", "Adakah alat tiba, lengkap dan berfungsi."]],
      audit: "Penggunaan aset sedia ada di sekolah tidak dapat dikira di sini. Audit aset diperlukan dahulu, jadi tiada unjuran penjimatan diberikan.", full: "Model penuh: semua andaian",
    },
    gov: {
      title: "Keputusan dan tadbir urus", principle: "Kerajaan menetapkan hasil. Pengendali menyampaikan perkhidmatan. Guru memberi tumpuan kepada pengajaran.", rule: "Tiada aset tanpa model operasi. Tiada pelaburan tanpa akauntabiliti kitar hayat.",
      kits: "Dua cara melengkapkan sekolah", kitItems: [["KitDirect", "Alat asas, mampu milik dan kerap digunakan. Guna aset sekolah dahulu. Model A ialah pilihan utama."], ["KitShare", "Alat mahal, khusus atau jarang digunakan. Model B dan C dinilai dalam kajian kebolehlaksanaan."]],
      models: "Tiga model pemilikan", modelItems: [["A", "Milik sekolah", "Sekolah memiliki alat. Risiko: aset terbiar, rosak dan akses tidak sama rata."], ["B", "Milik kerajaan, dikongsi", "Dikendalikan oleh pelaksana yang bertanggungjawab. Risiko: kos perkhidmatan dan kapasiti."], ["C", "Milik penyedia", "Akses diuruskan sebagai perkhidmatan. Risiko: komitmen yuran dan syarat kontrak."]], modelNote: "Tiada model yang automatik lebih baik. Kos kitar hayat terendah sahaja bukan sebab untuk memilih pemilikan sekolah.",
      places: "Lokasi berasingan daripada pemilikan", placeItems: [["Dihoskan kerajaan", "PKG atau Hab STEM sedia ada ialah peluang, bukan kewajipan."], ["Dihoskan penyedia", "Sesuai jika perkhidmatan lebih cekap dan syarat dipenuhi."], ["Hibrid", "Simpanan dan pengedaran dibahagi mengikut kawasan."]], placeNote: "Aset kerajaan yang disimpan di luar masih memerlukan kebenaran, jagaan dan akauntabiliti.",
      roles: "Siapa bertanggungjawab", roleItems: { owner: { name: "Pemilik program", text: "Menetapkan hasil, piawaian dan keputusan." }, funder: { name: "Rakan pembiaya", text: "Membiayai alat atau akses. Tidak menjadi pengendali." }, custodian: { name: "Pemilik aset dan penjaga", text: "Memegang rekod, kebenaran dan pelupusan aset." }, partner: { name: "Rakan pelaksana", text: "Jadual, penyediaan, inventori, penghantaran, ujian, penyelenggaraan, pembaikan dan laporan." }, schools: { name: "Sekolah peserta", text: "Merancang PdP, meminta, menggunakan dan memulangkan alat." } }, roleNote: "Tiada organisasi telah dilantik. Pelaksana mungkin universiti, NGO atau penyedia yang layak, tertakluk pada perolehan. Tugas ini tidak diserahkan kepada pegawai PKG atau guru.",
      gate: "Pintu kesediaan operasi", gateText: "Sahkan semua sebelum membeli alat khusus tambahan.", gates: { location: "Lokasi operasi yang berdaya maju", custody: "Jagaan aset yang dibenarkan", partner: "Rakan pelaksana dikenal pasti", logistics: "Logistik dibiayai", maintenance: "Penyelenggaraan dibiayai", capacity: "Keupayaan operasi", standards: "Piawaian perkhidmatan dipersetujui", approval: "Kelulusan kewangan dan perolehan" }, open: "Belum disahkan", count: "{n} daripada {all} disahkan", fallback: "Jika syarat tidak dipenuhi", steps: ["Model B tidak berdaya maju: nilai Model C.", "Kedua-duanya tidak berdaya maju: guna alat sedia ada dan akses fasiliti melalui LocalConnect."], fund: "Peruntukan operasi RM9,000 adalah sementara dan perlu disahkan dengan pasaran. Ia tidak membiayai pengendali sepenuh masa.",
      options: "Pilihan keputusan", need: "Keperluan yang ingin dijawab", conditions: "Apa yang masih perlu dibuktikan", contract: "Model C: kontrak ilustrasi lima tahun", budget: "Belanjawan perintis dan soalan penyertaan",
    },
  },
  en: {
    title: "Government Workspace", motto: "Monitor. Anticipate. Evaluate. Decide.", promise: "Better evidence. Better decisions. Sustainable public value.",
    views: { overview: "Strategic Overview", performance: "Sustainability Performance", whatif: "What-if Simulator", governance: "Decisions and Governance" },
    real: { title: "The proposed pilot has not commenced", text: "Actual performance has not been measured. Funding has not been approved.", facts: [["12", "proposed schools"], ["360", "planned students"], ["RM50,000", "provisional budget"], ["12 months", "proposed period"]] },
    sim: { open: "Open the 1,500-school simulation", close: "Return to the actual position", label: "Illustrative simulation — not actual programme performance.", name: "1,500 schools — illustrative scale scenario", text: "Every figure is invented to show how this workspace would be used. It describes no programme, school or organisation." },
    overview: {
      decision: "The defensible decision now", decisionText: "Prepare a conditional pilot. Do not scale yet.", ask: "There is not enough evidence to claim an effect. Accountable people decide, not this system.",
      attention: "Needs management attention",
      items: [
        { title: "0 of 8 operating conditions confirmed", text: "Buy no more specialist equipment until all eight are clear.", view: "governance", open: "See the conditions" },
        { title: "No learning baseline yet", text: "The PBD–ESD guide must be validated before a target is set.", view: "performance", open: "See the indicators" },
        { title: "Two kits are expected to be 66.7% used", text: "All 12 requests can still be met. This is not a failure.", view: "performance", open: "See what it means" },
      ],
      horizons: "Four time horizons",
      kpis: { schools: "schools", schoolsText: "{students} students, {hubs} hubs, {kits} kits", met: "of requests met", metText: "{met} of {all}", use: "of kit slots used", useText: "{met} of {slots}", cost: "first-year cost", costText: "{each} for each fulfilled use" },
      areas: "Who gets equipment when they need it?", areaNames: { urban: "Urban", rural: "Rural", remote: "Remote" }, areaText: "Requests met, {schools} schools", target: "Proposed target {n}%",
      trend: "Use grows through the year", trendText: "Cumulative to the end of each quarter, percent", series: { met: "Requests met", use: "Kit slots used" }, quarter: "Q{n}",
      simDecision: "Recommendation in this scenario", simDecisionText: "Continue in urban and rural areas. Fix remote access before scaling.",
      simWhy: ["The main gap is remote schools: 87.1% against a proposed target of 95%.", "Overall use is 71.1%, so review schedules and hub locations before adding kits.", "Where a hub is not viable, evaluate a provider's service or LocalConnect."],
    },
    horizons: {
      short: { name: "Short term", when: "0–3 months", text: "Readiness, asset audit, baseline and operational feasibility." },
      medium: { name: "Medium term", when: "4–12 months", text: "Pilot, learning, workload, equipment access and spending." },
      long: { name: "Long term", when: "1–5 years", text: "Sustained adoption, lifecycle costs and institutional capacity." },
      strategic: { name: "Strategic horizon", when: "5–10 years", text: "Replacement, ownership strategy, service commitments and possible scaling." },
    },
    dimensions: { effectiveness: "Educational effectiveness", economic: "Economic sustainability", environment: "Environmental and resource efficiency", equity: "Social equity", institution: "Institutional sustainability" },
    reporters: { evaluator: "Programme evaluator", schools: "Programme coordinator", partner: "Implementation partner", owner: "Programme owner" },
    indicators: {
      competency: { name: "Sustainability competency development", source: "Matched PBD learning evidence mapped to selected ESD competencies", target: "To be agreed following instrument validation and baseline assessment" },
      prepTime: { name: "Teacher preparation time", source: "Short time log from a sample of teachers", target: "{n}% less" },
      utilisation: { name: "Shared-kit utilisation", source: "Loan records", target: "At least {n}%, subject to capacity and demand review" },
      fulfilment: { name: "Demand fulfilment", source: "Request and loan records", target: "At least {n}%" },
      access: { name: "Equitable essential support", source: "Participating school checklist", target: "All pilot schools" },
      onTime: { name: "On-time delivery", source: "Delivery records", target: "At least {n}%" },
      functional: { name: "Equipment complete and functional", source: "Checks on delivery and return", target: "At least {n}%" },
      inventory: { name: "Inventory accuracy", source: "Regular stock count", target: "At least {n}%" },
      spend: { name: "Pilot expenditure", source: "Programme financial records", target: "Within the provisional RM50,000" },
      idle: { name: "Time assets sit idle", source: "Loan records" },
      serviceable: { name: "Equipment fit for use", source: "Inspection records" },
      schoolsPerKit: { name: "Schools served by each kit", source: "Loan records" },
      maintenance: { name: "Maintenance cost a year", source: "Maintenance records" },
      costPerUse: { name: "Cost for each fulfilled use", source: "Financial and loan records" },
    },
    perf: {
      title: "Sustainability performance", intro: "Five dimensions and no overall score. What has not been measured stays empty.", targets: "Proposed planning targets, not official KPM standards.",
      head: { indicator: "Indicator", baseline: "Baseline", target: "Proposed target", actual: "Actual", trial: "Trial (invented)", simulation: "Simulated (invented)", source: "Evidence source", reporter: "Reported by", horizon: "Horizon" },
      baselineNone: "Not yet established", actualNone: "Not yet measured", noTarget: "No target", notHere: "Not relevant in this scenario", at: "At the proposed target", notYet: "Not yet at the proposed target", perKit: "{n} schools", days: "{n} days a year", minutes: "{n} minutes a lesson", less: "{n}% less",
      learning: "Competency development", learningText: "Share of students showing the agreed criterion, in the same students' work before and after.", approach: "Approach: matched PBD learning evidence mapped to selected ESD competencies. A Science TP is not converted into an ESD level.",
      learningHead: ["Competency", "Before", "After", "Change"], matched: "{n} matched students", complete: "{n}% of evidence complete", hidden: "Fewer than five matched students. Group figures are hidden.", points: "percentage points", noCause: "Without a comparison group, a change does not prove its cause.",
      detail: "Detailed resource performance",
      usage: { title: "Why 66.7% is not a failure", slots: "loan slots a year, two kits", loans: "planned loans", use: "of slots used", met: "of requests met", text: "These are two different indicators. Spare capacity may give flexibility, but its value has to be confirmed against real demand, downtime and cost.", do: "Recommended response", doItems: ["Review genuine demand.", "Examine scheduling and geographic coverage.", "Consider whether the number of kits is right.", "Evaluate asset productivity and service resilience."], never: "Do not generate requests just to reach 70%.", separate: "These two pilot kits are separate from the three-kit lifecycle comparison." },
      trialLabel: "Invented trial data. Not actual performance.",
    },
    data: {
      open: "Update Pilot Data", title: "Update Pilot Data", intro: "Try the workflow with invented aggregate figures. This form is separate from the simulator.",
      groups: { reach: "Reach", learning: "Learning", workload: "Teacher workload (minutes a lesson)", service: "Equipment service", money: "Spending" },
      fields: {
        schools: "Participating schools", supported: "Schools with essential support", students: "Students reached", activities: "Activities completed", sampled: "Students in the sample", matched: "Complete before and after",
        systemsBefore: "Systems thinking, before", systemsAfter: "Systems thinking, after", criticalBefore: "Critical thinking, before", criticalAfter: "Critical thinking, after", integratedBefore: "Integrated problem-solving, before", integratedAfter: "Integrated problem-solving, after",
        prepBefore: "Preparation time, before", prepAfter: "Preparation time, during the pilot", slots: "Loan slots available", requests: "Requests", fulfilled: "Loans fulfilled", onTime: "Delivered on time", functional: "Received complete and working", listed: "Items on record", found: "Items found in the count", spend: "Spending (RM)",
      },
      fill: "Fill in the invented example", apply: "Show in performance", close: "Close", clear: "Remove the trial data", whole: "Enter a whole number, 0 or more.", over: "Cannot be more than “{field}”.", privacy: "Do not enter real data, school names or student information. Nothing is saved or sent; the figures disappear when the page is reloaded.",
    },
    whatif: {
      title: "What-if Simulator", intro: "One question, one assumption, one graph. Twelve schools, five years, illustrative figures.", pick: "Question",
      questions: {
        service: {
          name: "At what service cost does sharing become cheaper?", axis: "Service cost a year, Model B", unit: "RM", y: "Total cost over five years", a: "A. School-owned", b: "B. Shared", now: "Original assumption {x}",
          reading: { changed: "Model B's service costs {x} a year. Everything else stays the same.", result: { aLower: "Model B costs {gap} more than A over five years.", equal: "Both models cost the same over five years.", bLower: "Model B costs {gap} less than A over five years. This is an illustrative difference, not a saving." }, threshold: "Break-even is {t} a year.", action: { aLower: "Get a real service cost from the market before choosing B. Do not choose A on cost alone.", equal: "Cost no longer decides. Compare access, reliability and the risk of idle assets.", bLower: "Confirm that this amount can pay for dependable logistics and maintenance." } },
        },
        uses: {
          name: "How much more use makes sharing worthwhile?", axis: "Extra comparable uses under Model B, compared with A", unit: "%", y: "Cost for each fulfilled use", a: "A. School-owned", b: "B. Shared", now: "Original assumption {x}",
          reading: { changed: "Model B fulfils {x} more comparable uses than A.", result: { aLower: "Each use still costs {gap} more under B.", equal: "Each use costs the same.", bLower: "Each use costs {gap} less under B. B's total spending is still higher." }, threshold: "B needs more than {t} extra comparable uses. This depends on how often A is assumed to be used; it is not a universal limit.", action: { aLower: "Audit how often schools use the equipment they have. Test real demand in the pilot.", equal: "Check whether real demand goes beyond this level.", bLower: "Confirm that the extra use serves learning, and is not created to reach a KPI." } },
        },
      },
      threshold: "Equal cost", heads: { changed: "What changed", result: "Projected consequence", threshold: "Threshold affected", action: "Action to consider" }, reset: "Return to the original assumption",
      costs: "Total lifecycle cost, original assumptions", costsText: "12 schools. Illustrative figures, not quotations.", differ: "Five different things",
      differItems: [["Lowest total spending", "How much money goes out."], ["Lowest cost for each use", "What each real use costs."], ["Educational effectiveness", "Whether students learn. Not yet measured."], ["Equitable access", "Who is still left out."], ["Service reliability", "Whether equipment arrives complete and working."]],
      audit: "How much schools use the equipment they already own cannot be worked out here. An asset audit is needed first, so no savings projection is given.", full: "Full model: every assumption",
    },
    gov: {
      title: "Decisions and governance", principle: "Government specifies the outcomes. The operator delivers the service. Teachers focus on teaching.", rule: "No asset without an operating model. No investment without lifecycle accountability.",
      kits: "Two ways to equip schools", kitItems: [["KitDirect", "Essential, affordable, often-used equipment. School assets first. Model A is preferred."], ["KitShare", "Costly, specialised or rarely used equipment. Models B and C are evaluated in the feasibility study."]],
      models: "Three ownership models", modelItems: [["A", "School-owned", "The school owns it. Risks: idle or worn-out assets, and unequal access."], ["B", "Government-owned, shared", "Run by an accountable operator. Risks: service cost and capacity."], ["C", "Provider-owned", "Access managed as a service. Risks: fee commitments and contract terms."]], modelNote: "No model is automatically better. The lowest lifecycle cost alone is not a reason to choose school ownership.",
      places: "Location is separate from ownership", placeItems: [["Government-hosted", "Existing PKG or Hab STEM facilities are an opportunity, not a requirement."], ["Provider-hosted", "Suitable if service is more efficient and requirements are met."], ["Hybrid", "Storage and distribution shared between areas."]], placeNote: "Government assets kept elsewhere still need authorisation, custody and accountability.",
      roles: "Who is responsible", roleItems: { owner: { name: "Programme owner", text: "Sets outcomes and standards, and decides." }, funder: { name: "Funding partner", text: "Pays for equipment or access. Does not become the operator." }, custodian: { name: "Asset owner and custodian", text: "Holds records, authorisation and disposal." }, partner: { name: "Implementation partner", text: "Scheduling, preparation, inventory, delivery, testing, maintenance, repair and reporting." }, schools: { name: "Participating schools", text: "Plan lessons, then request, use and return equipment." } }, roleNote: "No organisation has been appointed. The partner could be a university, NGO or qualified provider, subject to procurement. This work does not pass to PKG officers or teachers.",
      gate: "Operational readiness gate", gateText: "Confirm every item before buying more specialist equipment.", gates: { location: "Viable operating location", custody: "Authorised asset custody", partner: "Identified implementation partner", logistics: "Funded logistics", maintenance: "Funded maintenance", capacity: "Operational capacity", standards: "Agreed service standards", approval: "Financial and procurement approval" }, open: "Not confirmed", count: "{n} of {all} confirmed", fallback: "If the gate is not met", steps: ["Model B is not viable: evaluate Model C.", "Neither is viable: use existing equipment and facility access through LocalConnect."], fund: "The RM9,000 operations allocation is provisional and needs market validation. It cannot fund a full-time operator.",
      options: "Decision options", need: "The need this answers", conditions: "What still has to be shown", contract: "Model C: an illustrative five-year contract", budget: "Pilot budget and participation questions",
    },
  },
};
