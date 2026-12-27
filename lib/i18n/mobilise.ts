import type { ArrangementId, Check, GuideKey, Line, LEARNING, Source, Support, Tier, WORKFLOW } from "../mobilise";
import type { Lang } from "./index";

type Guide = { name: string; what: string; setup: string[]; safety: string[]; condition: string[]; trouble: string[]; care: string[] };
/** Wording for Mobilise and Connect (T17), kept in one place for proofreading. */
type Words = {
  title: string;
  intro: string;
  demoLabel: string;
  demo: string;
  jump: { kit: string; needs: string; workflow: string; guide: string; connect: string; catalogue: string };
  start: { title: string; text: string; example: string; readiness: string };
  needs: {
    title: string;
    intro: string;
    items: Record<Line["item"], string>;
    tiers: Record<Tier, string>;
    sources: Record<Source, string>;
    reasons: Record<string, string>;
    counts: string;
    needOnly: string;
    open: string;
    general: string;
  };
  prep: { title: string; intro: string; moved: string; movedItems: string[]; stays: string; staysItems: string[]; note: string };
  flow: {
    title: string;
    intro: string;
    imageAlt: string;
    who: string;
    support: Record<Support, string>;
    supportNote: Record<Support, string>;
    instrumentCheck: string;
    list: string;
    nothing: string;
    steps: Record<(typeof WORKFLOW)[number]["id"], { name: string; text: string }>;
    roles: { teacher: string; app: string };
    next: string;
    again: string;
    done: string;
    hub: string;
    both: string;
  };
  guide: {
    title: string;
    intro: string;
    unverified: string;
    parts: Record<Exclude<keyof Guide, "name" | "what">, string>;
    items: Record<GuideKey, Guide>;
    qrButton: string;
    qrAlt: string;
    qrNote: string;
    qrLong: string;
    qrFile: string;
    print: string;
    code: string;
  };
  connect: {
    title: string;
    intro: string;
    notDirectory: string;
    all: string;
    arrangements: Record<ArrangementId, { name: string; text: string }>;
    filter: string;
    synthetic: string;
    details: string;
    kitLink: string;
    fields: { relevance: string; expertise: string; location: string; theme: string; fee: string; transport: string; forms: string; access: string; capacity: string; verification: string };
    themes: Record<"energy" | "water" | "waste" | "biodiversity", string>;
    distance: string;
    accessYes: string;
    accessNo: string;
    accessUnknown: string;
    capacity: string;
    noLimit: string;
    verification: string;
    checks: Record<Check["key"], [string, string]>;
    toCheck: string;
    allChecked: string;
    order: string;
    hidden: string;
    choose: string;
    chosen: string;
    none: string;
    journeyTitle: string;
    journeyIntro: string;
    pick: string;
    journey: Record<(typeof LEARNING)[number], { name: string; text: string; byArrangement?: Record<ArrangementId, string> }>;
    journeyRule: string;
    costTitle: string;
    costs: string[];
    guardTitle: string;
    guard: string[];
    refTitle: string;
    refIntro: string;
    refSource: string;
    refOthers: string;
  };
};

const ms: Words = {
  title: "Gerakkan sumber dan hubungkan komuniti",
  intro: "Apa yang kelas ini perlukan, dari mana ia datang, dan siapa di luar sekolah boleh membantu murid belajar.",
  demoLabel: "SIMULASI",
  demo: "Hab STEM, KitShare, KitDirect dan LocalConnect ialah cadangan. Tiada inventori, pembelian, tempahan atau mesej yang sebenar. Rakan yang dipadankan ialah rekaan.",
  jump: { kit: "Kit khusus", needs: "Keperluan", workflow: "Aliran Hab STEM", guide: "Panduan alatan", connect: "LocalConnect", catalogue: "Katalog" },
  start: {
    title: "Mulakan dengan keadaan kelas",
    text: "Halaman ini menggunakan jawapan Kesediaan Bilik Darjah, supaya anda tidak ditanya dua kali. Lengkapkannya, atau muat contoh rekaan.",
    example: "Muat contoh Cool School",
    readiness: "Pergi ke Kesediaan Bilik Darjah",
  },
  needs: {
    title: "Aset dahulu, beli kemudian",
    intro: "Setiap barang mempunyai punca yang dicadangkan dan sebabnya. Kekurangan asas dan pilihan tambahan dipisahkan.",
    items: { thermometers: "Termometer", boxes: "Kotak seragam untuk model", basics: "Alatan asas untuk topik ini", materials: "Plastik, kerajang, kad, surat khabar, pita", models: "Set model bilik darjah siap", additional: "Alatan tambahan yang diminta oleh guru", camera: "Kamera pengimejan terma", loggers: "Pencatat data suhu berbilang saluran", sensors: "Sensor digital suhu dan kelembapan", anemometer: "Anemometer", lightMeter: "Meter keamatan cahaya", buildingSystem: "Sistem pemantauan tenaga bangunan" },
    tiers: { essential: "Asas · wajib", preparation: "Pilihan · kurangkan persediaan", enhanced: "Dipertingkat · pilihan", advanced: "Lanjutan · pilihan" },
    sources: { assets: "Aset sekolah", substitute: "Pengganti atau bahan terpakai", kitDirect: "KitDirect (cadangan)", kitShare: "KitShare (cadangan)", localConnect: "LocalConnect (cadangan)", unresolved: "Belum diselesaikan", check: "Semak di sekolah", notChosen: "Tidak diperlukan" },
    reasons: {
      enough: "Sekolah sudah ada secukupnya untuk susunan ini.",
      basic_kitDirect: "Alatan asas yang kerap digunakan. Sesuai disimpan di sekolah.",
      basic_kitShare: "Anda memilih perkongsian. Ia mungkin tidak tiba tepat pada masanya untuk alatan yang kerap digunakan.",
      reuse: "Kumpulkan kotak terpakai yang sama saiz dan warna. Simpan untuk kelas seterusnya.",
      substituteGeneral: "Semak makmal lain dan gunakan pengganti yang selamat sebelum membeli.",
      additional: "Alatan sedia ada sudah mencukupi untuk pelajaran ini. Permintaan tambahan ini berasaskan sebab anda; nyatakan barangnya kepada penyelaras.",
      byChoice: "Pilihan anda, dengan sebab yang direkodkan. Aset atau pengganti masih tersedia.",
      unresolved: "Punca yang dipilih tidak menutup kekurangan ini. Ubah susunan atau punca sebelum mengajar.",
      notCounted: "Tidak dikira oleh Kesediaan Bilik Darjah. Biasanya ada di sekolah atau boleh diguna semula.",
      models: "Besar, dan digunakan beberapa kali setahun sahaja, jadi perkongsian wajar dipertimbangkan. Ia menggantikan kerja memotong kotak, bukan keperluan untuk mengajar.",
      notChosen: "Pembelajaran teras tidak memerlukannya.",
      owned: "Sekolah sudah mempunyainya. Semak keadaannya dan gunakan dahulu.",
      askFirst: "Belum disemak. Tiada pinjaman dicadangkan sehingga sekolah mengesahkan ia tiada.",
      declined: "Anda memilih untuk tidak meminjam. Laluan asas diteruskan.",
      bought: "Anda memilih pembelian, dengan sebab yang direkodkan. Nilai kos penuh dan kekerapan guna.",
      camera: "Membolehkan murid melihat corak suhu permukaan. Mahal dan jarang digunakan oleh satu sekolah.",
      loggers: "Mengukur beberapa titik serentak. Perlu ditentukur dan digunakan untuk beberapa topik sahaja.",
      sensors: "Mengaitkan kelembapan dengan keselesaan. Sekali-sekala digunakan dan perlu ditentukur.",
      anemometer: "Mengukur aliran udara di bukaan. Kecil, mudah alih dan sekali-sekala digunakan.",
      lightMeter: "Mengukur cahaya yang hilang akibat teduhan. Kecil, mudah alih dan sekali-sekala digunakan.",
      buildingSystem: "Dipasang pada bangunan, jadi tidak boleh dipinjamkan. Murid boleh melihat datanya bersama pakar.",
    },
    counts: "Ada {have} · Perlu {need} · Kurang {short}",
    needOnly: "{need} model",
    open: "Kekurangan yang tinggal",
    general: "Kiraan terperinci hanya ada untuk cabaran haba Cool School. Untuk topik ini, keperluan asas tidak dikira satu demi satu.",
  },
  prep: {
    title: "Model siap yang boleh diguna semula",
    intro: "Penyediaan kali pertama dianggarkan {base} minit untuk cabaran ini. Itu anggaran, belum diukur.",
    moved: "Kerja yang boleh dipindahkan daripada guru",
    movedItems: ["Mengumpul kotak yang sama saiz", "Memotong tingkap dan lubang termometer", "Menampal plastik lut sinar", "Membandingkan termometer dan memadankannya", "Memeriksa dan membaiki model selepas digunakan"],
    stays: "Kerja yang kekal dengan guru",
    staysItems: ["Mencuba ujian sekali di tempat sebenar", "Menilai keselamatan matahari, lampu dan ruang", "Menyesuaikan sokongan untuk murid", "Mengajar, menyoal dan mentaksir"],
    note: "Tiada penjimatan masa dituntut. Perintis perlu mengukur masa persediaan dengan dan tanpa set siap.",
  },
  flow: {
    title: "Aliran kerja Hab STEM",
    intro: "Guru muncul dua kali: menyatakan keperluan, dan mengajar. Logistik diuruskan oleh orang lain.",
    imageAlt: "Ilustrasi janaan AI bagi satu set alatan. Bukan kit sebenar.",
    who: "Siapa mengurus logistik?",
    support: { coordinator: "Penyelaras yang ditetapkan", operator: "Pengendali perkhidmatan (cadangan)" },
    supportNote: {
      coordinator: "Kakitangan sokongan yang diberi masa dan peranan untuk tugas ini. Jika ia hanya ditambah pada beban guru, tujuannya gagal.",
      operator: "Pihak yang dilantik melalui proses perolehan biasa. Tiada kontrak atau pelantikan wujud.",
    },
    instrumentCheck: "Contoh rekaan: bateri pencatat data lemah. Ia dicas, dan semua saluran dibandingkan sebelum dihantar.",
    list: "Dalam permintaan ini:",
    nothing: "Tiada apa perlu diminta. Aset sekolah dan bahan terpakai sudah memadai, jadi tiada permintaan dibuat.",
    steps: {
      identified: { name: "Keperluan dikenal pasti", text: "Datang terus daripada Kesediaan Bilik Darjah. Guru tidak mengisi borang lain." },
      matching: { name: "Padanan sumber", text: "Aset sekolah dan pengganti disemak dahulu. Hanya baki dihantar ke sini." },
      request: { name: "Permintaan", text: "Sokongan menyemak senarai, tarikh dan lokasi. Guru hanya mengesahkan." },
      preparation: { name: "Penyediaan dan pemeriksaan", text: "Contoh rekaan: satu model mempunyai tingkap longgar. Ia dibaiki sebelum dihantar." },
      delivery: { name: "Hantar atau ambil", text: "Set dibawa ke makmal bersama senarai kandungan dan label QR." },
      use: { name: "Guna di bilik darjah", text: "Guru mengajar cabaran Cool School. Kerosakan dicatat pada label, tanpa borang tambahan." },
      return: { name: "Pulang dan selenggara", text: "Set KitShare dikira, dibersihkan, ditentukur dan dibaiki. Barang KitDirect kekal di sekolah dalam rutin pemeriksaan biasa." },
    },
    roles: { teacher: "Guru", app: "GreenSTEM" },
    next: "Langkah seterusnya (simulasi)",
    again: "Mula semula",
    done: "Simulasi selesai. Tiada apa-apa dihantar, ditempah atau dibeli.",
    hub: "Hab STEM–Maker Hub Sekolah: cadangan untuk menggunakan ruang pendidikan sedia ada yang sesuai, seperti bengkel atau makerspace sekolah, sebelum membina yang baharu. Tidak semua daerah mempunyainya, dan model ini belum diluluskan.",
    both: "Kedua-dua susunan ialah cadangan.",
  },
  guide: {
    title: "Panduan Alatan Pintar",
    intro: "Panduan ringkas untuk set Cool School dan kit khusus. Ia berfungsi di luar talian selepas kandungan dimuat turun.",
    unverified: "Draf, belum disahkan oleh pakar. Ikut manual pengeluar dan peraturan keselamatan makmal sekolah jika berbeza.",
    parts: { setup: "Pasang", safety: "Guna dengan selamat", condition: "Semak keadaan", trouble: "Jika ada masalah", care: "Jaga dan simpan" },
    items: {
      thermometer: {
        name: "Termometer alkohol atau digital", what: "Mengukur suhu udara di dalam model. Jangan gunakan termometer merkuri.",
        setup: ["Letakkan semua termometer bersama selama beberapa minit, kemudian pasangkan yang bacaannya hampir sama.", "Letakkan bebuli di tengah kotak pada ketinggian yang sama.", "Teduhkan bebuli daripada cahaya terus dengan kad kecil, sama pada setiap kotak."],
        safety: ["Pegang batang kaca dengan berhati-hati. Jangan paksa melalui lubang yang sempit.", "Jika kaca pecah, jauhkan murid dan panggil guru."],
        condition: ["Kaca tidak retak dan skala boleh dibaca", "Cecair tidak terputus", "Bacaan hampir sama dengan pasangannya"],
        trouble: ["Bacaan berbeza daripada yang lain: asingkan dan jangan gunakan untuk membandingkan.", "Bacaan tidak berubah: pastikan bebuli tidak menyentuh kotak; semak bateri jika digital."],
        care: ["Lap, keringkan dan simpan mendatar dalam bekas berlapik.", "Tandakan yang rosak supaya tidak dikira sebagai berfungsi."],
      },
      model: {
        name: "Model bilik darjah (kotak)", what: "Kotak seragam dengan satu tingkap lut sinar dan satu lubang termometer.",
        setup: ["Labelkan model kawalan dan model ujian.", "Uji semua kotak tanpa perubahan dahulu, bersebelahan, untuk melihat perbezaan asal.", "Halakan semua tingkap ke arah yang sama."],
        safety: ["Orang dewasa memotong kotak dengan pisau.", "Awas tepi kerajang dan pantulan silau. Jangan pandang matahari."],
        condition: ["Saiz, warna dan tingkap sama", "Tiada celah selain lubang termometer", "Kering dan tidak kemek"],
        trouble: ["Kotak memanas secara berbeza sebelum diubah: tukar kedudukan dan uji semula. Jika masih berbeza, jangan jadikannya pasangan.", "Plastik longgar: tampal semula sebelum ujian."],
        care: ["Tanggalkan perubahan reka bentuk selepas kelas.", "Simpan kering dan tidak dihimpit untuk kelas seterusnya."],
      },
      lamp: {
        name: "Lampu haba (pelan dalaman)", what: "Sumber haba apabila hujan. Dikendalikan oleh guru sahaja.",
        setup: ["Letakkan pada pemegang yang stabil, sama jarak dari setiap kotak.", "Ikut jarak yang ditetapkan pengeluar, dan cuba dahulu sebelum kelas.", "Pastikan kabel tidak merentasi laluan."],
        safety: ["Jauhkan daripada kad, plastik dan kertas.", "Jangan tinggalkan tanpa pengawasan. Matikan jika ada bau atau asap.", "Biarkan sejuk sebelum disentuh atau dialihkan."],
        condition: ["Kabel, palam dan pemegang tidak rosak", "Mentol jenis yang betul untuk pemegang"],
        trouble: ["Suhu hampir tidak berubah: lampu LED biasa mungkin terlalu sedikit habanya.", "Lampu tidak menyala: cabut palam dan serahkan kepada kakitangan yang bertauliah."],
        care: ["Cabut palam, sejukkan, kemudian simpan.", "Ikut jadual pemeriksaan elektrik sekolah."],
      },
      sensor: {
        name: "Sensor suhu digital (pilihan)", what: "Memberi bacaan lebih kerap. Pembelajaran teras tidak memerlukannya.",
        setup: ["Cas atau tukar bateri sebelum hari pelajaran.", "Bandingkan dengan termometer biasa dahulu.", "Letakkan hujung sensor di kedudukan yang sama seperti bebuli."],
        safety: ["Jauhkan elektronik daripada air dan sumber haba terus.", "Jangan sambungkan ke akaun peribadi murid."],
        condition: ["Bateri, kabel dan hujung sensor baik", "Bacaan hampir sama dengan termometer rujukan"],
        trouble: ["Tiada bacaan: semak sambungan dan bateri, kemudian gunakan termometer biasa.", "Bacaan melompat: ganti sensor dan catat masalahnya."],
        care: ["Padam data sebelum dipulangkan.", "Simpan dengan pengecas dan senarai kandungan."],
      },
      thermalKit: {
        name: "Kit Siasatan Bangunan Pintar & Terma", what: "Kamera terma, pencatat data, sensor, anemometer dan meter cahaya. Mulakan dengan satu soalan, bukan semua alat.",
        setup: ["Kira barang dengan senarai kandungan.", "Bandingkan semua saluran suhu dengan termometer rujukan pada tempat yang sama.", "Tetapkan masa pencatat data dan selang bacaan.", "Tandakan tempat mengukur supaya ujian boleh diulang."],
        safety: ["Jangan rakam muka atau badan orang dengan kamera terma.", "Jangan halakan kamera kepada matahari.", "Jangan panjat atau bersandar pada tingkap untuk mengukur.", "Jauhkan kabel daripada laluan."],
        condition: ["Bateri, kabel, kanta dan kuar baik", "Bacaan semua saluran hampir sama pada suhu yang sama", "Tarikh tentukuran tercatat, jika alat memerlukannya"],
        trouble: ["Kerajang kelihatan sejuk dalam imej terma: permukaan berkilat lebih banyak menunjukkan pantulan, bukan suhunya sendiri. Tampal pita matt dan ukur di situ.", "Imej tidak menembusi kaca: kamera membaca permukaan kaca.", "Anemometer membaca sifar: udara mungkin terlalu perlahan untuk alat itu."],
        care: ["Padam imej dan data sebelum dipulangkan.", "Simpan kanta bertutup, dalam bekas yang kering.", "Laporkan alat yang terjatuh, walaupun ia masih hidup."],
      },
    },
    qrButton: "Tunjuk label QR",
    qrAlt: "Kod QR yang membuka panduan ini",
    qrNote: "Label ini membuka panduan pada alamat laman ini. Telefon memerlukan internet, atau kandungan luar talian yang sudah dimuat turun. Pada pratonton, log masuk diperlukan.",
    qrFile: "Salinan luar talian ini tidak mempunyai alamat web, jadi kod QR tidak dibuat. Gunakan kod bertulis.",
    qrLong: "Alamat laman ini terlalu panjang untuk label. Gunakan kod bertulis.",
    print: "Cetakan halaman ini hanya mengandungi panduan yang dibuka.",
    code: "Kod",
  },
  connect: {
    title: "LocalConnect",
    intro: "Menjadikan kemudahan komuniti, institusi dan kepakaran sebagai sambungan bilik darjah.",
    notDirectory: "Ini bukan direktori. Peluang dipaparkan hanya jika ia membantu murid mencapai sesuatu dalam pelajaran ini.",
    all: "Semua",
    arrangements: {
      schoolToExpert: { name: "Sekolah ke Pakar", text: "Murid melawat kemudahan yang sesuai." },
      expertToSchool: { name: "Pakar ke Sekolah", text: "Pakar mengendalikan aktiviti di sekolah." },
      remote: { name: "Pakar dari Jauh", text: "Sesi maya atau bahan yang dimuat turun." },
    },
    filter: "Cara penyampaian",
    synthetic: "Rekaan",
    details: "Butiran: yuran, pengangkutan, akses dan status",
    kitLink: "Dengan kit khusus",
    fields: { relevance: "Kaitan dengan pelajaran", expertise: "Kepakaran", location: "Lokasi", theme: "Tema", fee: "Yuran", transport: "Pengangkutan", forms: "Tingkatan", access: "Akses", capacity: "Kapasiti", verification: "Status" },
    themes: { energy: "Tenaga", water: "Air", waste: "Sisa", biodiversity: "Biodiversiti" },
    distance: "lebih kurang {km} km",
    accessYes: "Akses tanpa tangga",
    accessNo: "Ada tangga",
    accessUnknown: "Belum diketahui",
    capacity: "Sehingga {n} murid",
    noLimit: "Tiada had ditetapkan",
    verification: "Rekod rekaan. Bukan rakan sebenar.",
    checks: {
      form: ["Sesuai untuk tingkatan ini", "Semak kesesuaian umur"],
      capacity: ["Muat untuk kelas ini", "Kelas mungkin perlu dibahagi"],
      time: ["Ada masa untuk kelulusan", "Minggu ini terlalu awal untuk kelulusan"],
      distance: ["Dekat", "Jauh: pertimbangkan pilihan maya"],
      access: ["Tiada halangan akses yang dinyatakan", "Tanya tentang akses untuk murid anda"],
      connection: ["Boleh digunakan tanpa internet kelas", "Memerlukan internet yang baik"],
      transport: ["", "Atur dan biayai pengangkutan murid"],
      fee: ["Tiada yuran program", "Ada yuran: tentukan siapa membayar"],
    },
    toCheck: "{n} perkara perlu diselesaikan",
    allChecked: "Tiada isu dikesan oleh peraturan ini",
    order: "Disusun mengikut bilangan perkara yang belum selesai, kemudian jarak. Ini bukan skor kualiti.",
    hidden: "{n} rekod rekaan tidak dipaparkan kerana tidak berkaitan dengan topik ini.",
    choose: "Gunakan dalam perjalanan pembelajaran",
    chosen: "Dipilih",
    none: "Belum ada contoh rakan untuk topik ini. Tiada padanan dibuat-buat.",
    journeyTitle: "Perjalanan pembelajaran Cool School",
    journeyIntro: "Dengan: {name}",
    pick: "Pilih satu peluang di atas untuk melihat peranannya dalam pelajaran.",
    journey: {
      before: { name: "Siasat sebelum bertemu pakar", text: "Murid menguji kotak yang sama dan membina hipotesis tentang cara haba masuk. Mereka menulis dua soalan yang tidak dapat dijawab oleh model." },
      observe: {
        name: "Perhatikan reka bentuk sebenar", text: "Murid mencatat satu ciri, cara ia mengurangkan haba, dan satu hadnya.",
        byArrangement: { schoolToExpert: "Di tapak: lakar teduhan, bumbung atau bukaan yang sebenar.", expertToSchool: "Di sekolah: berjalan ke dua bilik darjah bersama pakar dan bandingkan teduhannya.", remote: "Dalam video yang dimuat turun: hentikan pada setiap ciri dan catat pemerhatian." },
      },
      expert: {
        name: "Penerangan dan maklum balas pakar", text: "Pakar menjawab soalan murid dan bertanya apakah bukti mereka. Pakar tidak memilih jawapan untuk mereka.",
        byArrangement: { schoolToExpert: "Guru mengumpul soalan sebelum lawatan.", expertToSchool: "Setiap kumpulan membentangkan lakaran selama satu minit.", remote: "Guru menghantar soalan melalui wakil yang diberi kuasa; murid tidak menghubungi pakar." },
      },
      design: { name: "Reka bentuk dan uji", text: "Murid memilih satu perubahan, membina model dan membandingkannya dengan kawalan." },
      recommend: { name: "Cadangan berasaskan bukti", text: "Murid mencadangkan hanya apa yang disokong oleh data mereka, dan membezakannya daripada apa yang mereka lihat atau dengar." },
      assess: { name: "Taksir dengan GSCA", text: "Setiap murid ditaksir secara individu dengan rubrik cadangan yang belum disahkan." },
    },
    journeyRule: "Jika lawatan tidak memberi pemerhatian yang digunakan dalam reka bentuk atau cadangan, jangan adakannya.",
    costTitle: "Percuma tidak bermaksud tanpa kos",
    costs: ["Yuran program: mungkin percuma, disubsidi atau berbayar. Jangan andaikan setiap rakan boleh memberi percuma.", "Pengangkutan: boleh menjadi kos besar bagi sekolah yang jauh. Semak sebelum bertanya.", "Pengawasan: guru pengiring dan guru ganti.", "Penyampaian: masa pakar, bahan dan penyelarasan.", "Cadangan: subsidi diutamakan untuk sekolah yang jauh atau kurang mampu. Sumber dana belum ditentukan."],
    guardTitle: "Tadbir urus dan perlindungan murid",
    guard: ["LocalConnect tidak menggantikan prosedur KPM bagi kelulusan lawatan, keselamatan dan tadbir urus. Kelulusan datang dahulu.", "Komunikasi hanya antara guru dan wakil organisasi yang diberi kuasa.", "Pakar tidak menghubungi murid secara terus, dan tidak bersendirian dengan murid.", "Guru hadir dan bertanggungjawab sepanjang sesi, termasuk sesi maya.", "Tiada nama atau butiran murid diberikan kepada rakan melalui GreenSTEM."],
    refTitle: "Rujukan sebenar, bukan rakan",
    refIntro: "Organisasi ini belum dihubungi. Kemudahan, kos dan kesediaan mereka belum disahkan.",
    refSource: "Sumber, disemak",
    refOthers: "Kategori lain untuk diterokai: pusat pendidikan alam sekitar, pihak berkuasa tempatan dan program jangkauan industri.",
  },
};

const en: Words = {
  title: "Mobilise resources and connect the community",
  intro: "What this class needs, where it comes from, and who outside the school can help students learn.",
  demoLabel: "SIMULATION",
  demo: "Hab STEM, KitShare, KitDirect and LocalConnect are proposals. No inventory, purchase, booking or message is real. The matched partners are invented.",
  jump: { kit: "Specialist kit", needs: "What is needed", workflow: "Hab STEM workflow", guide: "Equipment guide", connect: "LocalConnect", catalogue: "Catalogue" },
  start: {
    title: "Start with the class",
    text: "This page uses the answers from Classroom Readiness, so you are not asked twice. Complete it, or load the invented example.",
    example: "Load the Cool School example",
    readiness: "Go to Classroom Readiness",
  },
  needs: {
    title: "Asset First, Purchase Last",
    intro: "Every item has a recommended source and a reason. Essential gaps are kept apart from optional extras.",
    items: { thermometers: "Thermometers", boxes: "Matching boxes for the models", basics: "Basic equipment for this topic", materials: "Clear plastic, foil, card, newspaper, tape", models: "Set of ready-made model classrooms", additional: "Extra equipment the teacher asked for", camera: "Thermal imaging camera", loggers: "Multichannel temperature data logger", sensors: "Digital temperature and humidity sensors", anemometer: "Anemometer", lightMeter: "Light intensity meter", buildingSystem: "Building energy-monitoring system" },
    tiers: { essential: "Essential · required", preparation: "Optional · less preparation", enhanced: "Enhanced · optional", advanced: "Advanced · optional" },
    sources: { assets: "School assets", substitute: "Substitute or reused items", kitDirect: "KitDirect (proposed)", kitShare: "KitShare (proposed)", localConnect: "LocalConnect (proposed)", unresolved: "Not resolved", check: "Check at school", notChosen: "Not needed" },
    reasons: {
      enough: "The school already has enough for this arrangement.",
      basic_kitDirect: "Basic and often used, so it suits being kept at the school.",
      basic_kitShare: "You chose sharing. For items used often, they may not arrive when needed.",
      reuse: "Collect used boxes of the same size and colour. Keep them for the next class.",
      substituteGeneral: "Check other laboratories and use a safe substitute before buying.",
      additional: "The equipment at school is already enough for this lesson. This extra request rests on your reason; tell the coordinator which item it is.",
      byChoice: "Your choice, with a recorded reason. Assets or substitutes are still available.",
      unresolved: "The chosen source does not close this gap. Change the arrangement or the source before teaching.",
      notCounted: "Classroom Readiness does not count these. Schools usually have them, or they can be reused.",
      models: "Bulky and used only a few times a year, so sharing is worth considering. It replaces cutting boxes; it is not required for teaching.",
      notChosen: "The core learning does not need it.",
      owned: "The school already has it. Check its condition and use it first.",
      askFirst: "Not checked. No loan is suggested until the school confirms it has none.",
      declined: "You chose not to borrow. The basic pathway goes ahead.",
      bought: "You chose to buy, with a recorded reason. Weigh the full cost and how often it will be used.",
      camera: "Lets students see surface-temperature patterns. Costly, and rarely used by one school alone.",
      loggers: "Measures several points at once. Needs calibration and serves only a few topics.",
      sensors: "Links humidity to comfort. Used now and then, and needs calibration.",
      anemometer: "Measures airflow at openings. Small, portable and used now and then.",
      lightMeter: "Measures the light lost to shading. Small, portable and used now and then.",
      buildingSystem: "Fixed to a building, so it cannot be lent. Students can study its data with an expert.",
    },
    counts: "Have {have} · Need {need} · Short {short}",
    needOnly: "{need} models",
    open: "Gaps still open",
    general: "Detailed counts exist only for the Cool School heat challenge. For this topic, basic items are not counted one by one.",
  },
  prep: {
    title: "Ready-made models that can be reused",
    intro: "First-time preparation for this challenge is estimated at {base} minutes. That is an estimate, not a measurement.",
    moved: "Work that could move away from the teacher",
    movedItems: ["Collecting boxes of the same size", "Cutting windows and thermometer holes", "Fixing the clear plastic", "Comparing and pairing thermometers", "Checking and repairing models after use"],
    stays: "Work that stays with the teacher",
    staysItems: ["Trying the test once in the real place", "Judging the safety of sun, lamp and space", "Adjusting support for students", "Teaching, questioning and assessing"],
    note: "No time saving is claimed. A pilot must measure preparation time with and without a ready-made set.",
  },
  flow: {
    title: "The Hab STEM workflow",
    intro: "The teacher appears twice: to state the need, and to teach. Someone else handles the logistics.",
    imageAlt: "AI-generated illustration of an equipment set. Not a real kit.",
    who: "Who handles the logistics?",
    support: { coordinator: "Designated coordinator", operator: "Service operator (proposed)" },
    supportNote: {
      coordinator: "Support staff given the time and role for this work. If it is only added to a teacher's load, the purpose is lost.",
      operator: "A party appointed through normal procurement. No contract or appointment exists.",
    },
    instrumentCheck: "Invented example: the data logger's battery is low. It is charged, and all channels are compared before it leaves.",
    list: "In this request:",
    nothing: "Nothing needs requesting. School assets and reused items are enough, so no request is made.",
    steps: {
      identified: { name: "Requirement identified", text: "It comes straight from Classroom Readiness. The teacher fills in no other form." },
      matching: { name: "Resource matching", text: "School assets and substitutes are checked first. Only what remains comes here." },
      request: { name: "Request", text: "Support staff check the list, date and place. The teacher only confirms." },
      preparation: { name: "Preparation and condition check", text: "Invented example: one model has a loose window. It is repaired before it leaves." },
      delivery: { name: "Delivery or collection", text: "The set reaches the laboratory with a contents list and QR labels." },
      use: { name: "Classroom use", text: "The teacher teaches the Cool School challenge. Damage is noted on the label, with no extra form." },
      return: { name: "Return and maintenance", text: "KitShare sets are counted, cleaned, calibrated and repaired. KitDirect items stay at the school in its normal checks." },
    },
    roles: { teacher: "Teacher", app: "GreenSTEM" },
    next: "Next step (simulated)",
    again: "Start again",
    done: "Simulation finished. Nothing was sent, booked or bought.",
    hub: "Hab STEM–School Maker Hub: a proposal to use suitable existing education spaces, such as a school workshop or makerspace, before building anything new. Not every district has one, and the model is not approved.",
    both: "Both arrangements are proposals.",
  },
  guide: {
    title: "Smart Equipment Guide",
    intro: "A short guide for the Cool School set and the specialist kit. It works offline once the offline content is downloaded.",
    unverified: "Draft, not verified by an expert. Where they differ, follow the maker's manual and the school's laboratory safety rules.",
    parts: { setup: "Set up", safety: "Use safely", condition: "Check condition", trouble: "If something goes wrong", care: "Care and storage" },
    items: {
      thermometer: {
        name: "Alcohol or digital thermometer", what: "Measures the air temperature inside a model. Do not use mercury thermometers.",
        setup: ["Leave all thermometers together for a few minutes, then pair those that read almost the same.", "Place the bulb in the middle of the box, at the same height in each.", "Shade the bulb from direct light with a small card, the same way in every box."],
        safety: ["Handle glass stems with care. Never force one through a tight hole.", "If glass breaks, move students away and call the teacher."],
        condition: ["Glass not cracked, and the scale can be read", "Liquid column not broken", "Reads almost the same as its partner"],
        trouble: ["It reads differently from the others: set it aside and do not use it for comparing.", "The reading does not change: make sure the bulb does not touch the box; check the battery if digital."],
        care: ["Wipe, dry and store flat in a padded container.", "Mark broken ones so they are not counted as working."],
      },
      model: {
        name: "Model classroom (box)", what: "A matching box with one clear window and one thermometer hole.",
        setup: ["Label the control model and the test models.", "First test all boxes unchanged, side by side, to see how they differ.", "Point every window the same way."],
        safety: ["An adult cuts the boxes with a knife.", "Watch for foil edges and glare. Never look at the sun."],
        condition: ["Same size, colour and window", "No gaps except the thermometer hole", "Dry and not crushed"],
        trouble: ["Boxes warm differently before any change: swap their places and test again. If they still differ, do not pair them.", "The plastic is loose: fix it before testing."],
        care: ["Take off the design changes after class.", "Store dry and uncrushed for the next class."],
      },
      lamp: {
        name: "Heat lamp (indoor plan)", what: "The heat source when it rains. Used by the teacher only.",
        setup: ["Put it on a stable holder, the same distance from every box.", "Follow the maker's stated distance, and try it before class.", "Keep the cable off walkways."],
        safety: ["Keep it away from card, plastic and paper.", "Never leave it unattended. Switch it off if there is a smell or smoke.", "Let it cool before touching or moving it."],
        condition: ["Cable, plug and holder not damaged", "The right type of bulb for the holder"],
        trouble: ["The temperature hardly changes: an ordinary LED lamp may give too little heat.", "It does not light: unplug it and hand it to qualified staff."],
        care: ["Unplug, cool, then store.", "Follow the school's electrical inspection schedule."],
      },
      sensor: {
        name: "Digital temperature sensor (optional)", what: "Gives more frequent readings. The core learning does not need it.",
        setup: ["Charge it or change the battery before the lesson day.", "Compare it with an ordinary thermometer first.", "Place the tip where the thermometer bulb would be."],
        safety: ["Keep electronics away from water and direct heat.", "Do not connect it to students' personal accounts."],
        condition: ["Battery, cable and tip in good order", "Reads almost the same as the reference thermometer"],
        trouble: ["No reading: check the connection and battery, then use an ordinary thermometer.", "The reading jumps: replace the sensor and note the problem."],
        care: ["Delete the data before returning it.", "Store it with its charger and contents list."],
      },
      thermalKit: {
        name: "Smart Building & Thermal Investigation Kit", what: "Thermal camera, data logger, sensors, anemometer and light meter. Start with one question, not every instrument.",
        setup: ["Count the items against the contents list.", "Compare all temperature channels with a reference thermometer in the same place.", "Set the logger's clock and reading interval.", "Mark the measuring places so that the test can be repeated."],
        safety: ["Do not record anyone's face or body with the thermal camera.", "Do not point the camera at the sun.", "Do not climb or lean on windows to measure.", "Keep cables off walkways."],
        condition: ["Batteries, cables, lens and probes in good order", "All channels read almost the same at the same temperature", "Calibration date recorded, if the instrument needs one"],
        trouble: ["Foil looks cool in a thermal image: a shiny surface mostly shows reflections, not its own temperature. Stick on matt tape and measure there.", "The image does not see through glass: the camera reads the glass surface.", "The anemometer reads zero: the air may be too slow for it."],
        care: ["Delete images and data before returning it.", "Store with the lens covered, in a dry case.", "Report anything dropped, even if it still switches on."],
      },
    },
    qrButton: "Show QR label",
    qrAlt: "QR code that opens this guide",
    qrNote: "The label opens this guide at this website's address. The phone needs the internet, or the offline content already downloaded. On the preview, a login is needed.",
    qrFile: "This offline copy has no web address, so no QR code is made. Use the written code.",
    qrLong: "This website's address is too long for the label. Use the written code.",
    print: "Printing this page prints only the guides you have opened.",
    code: "Code",
  },
  connect: {
    title: "LocalConnect",
    intro: "Turning community facilities, institutions and expertise into an extension of the classroom.",
    notDirectory: "This is not a directory. An opportunity appears only if it helps students achieve something in this lesson.",
    all: "All",
    arrangements: {
      schoolToExpert: { name: "School-to-Expert", text: "Students visit a suitable facility." },
      expertToSchool: { name: "Expert-to-School", text: "An expert leads an activity at the school." },
      remote: { name: "Remote Expert Support", text: "A virtual session or downloaded material." },
    },
    filter: "Delivery arrangement",
    synthetic: "Invented",
    details: "Details: fee, transport, access and status",
    kitLink: "With the specialist kit",
    fields: { relevance: "Link to the lesson", expertise: "Expertise", location: "Location", theme: "Theme", fee: "Fee", transport: "Transport", forms: "Forms", access: "Access", capacity: "Capacity", verification: "Status" },
    themes: { energy: "Energy", water: "Water", waste: "Waste", biodiversity: "Biodiversity" },
    distance: "about {km} km",
    accessYes: "Step-free access",
    accessNo: "Has steps",
    accessUnknown: "Not known",
    capacity: "Up to {n} students",
    noLimit: "No limit set",
    verification: "Invented record. Not a real partner.",
    checks: {
      form: ["Suits this form", "Check that it suits the age"],
      capacity: ["Holds this class", "The class may need splitting"],
      time: ["Time for approval", "This week is too soon for approval"],
      distance: ["Nearby", "Far: consider the remote option"],
      access: ["No access barrier stated", "Ask about access for your students"],
      connection: ["Works without classroom internet", "Needs good internet"],
      transport: ["", "Arrange and fund student transport"],
      fee: ["No programme fee", "There is a fee: decide who pays"],
    },
    toCheck: "{n} to resolve",
    allChecked: "These rules found no issue",
    order: "Ordered by how much is still to resolve, then by distance. This is not a quality score.",
    hidden: "{n} invented record is not shown because it does not relate to this topic.",
    choose: "Use in the learning journey",
    chosen: "Chosen",
    none: "There is no example partner for this topic yet. No match is made up.",
    journeyTitle: "The Cool School learning journey",
    journeyIntro: "With: {name}",
    pick: "Choose an opportunity above to see its part in the lesson.",
    journey: {
      before: { name: "Investigate before meeting the expert", text: "Students test the unchanged boxes and form a hypothesis about how heat enters. They write two questions that the model cannot answer." },
      observe: {
        name: "Observe real design", text: "Students note one feature, how it reduces heat, and one limit.",
        byArrangement: { schoolToExpert: "On site: sketch real shading, roofs or openings.", expertToSchool: "At school: walk to two classrooms with the expert and compare their shading.", remote: "In the downloaded video: pause at each feature and note what is seen." },
      },
      expert: {
        name: "Expert explanation and feedback", text: "The expert answers students' questions and asks for their evidence. The expert does not choose the answer for them.",
        byArrangement: { schoolToExpert: "The teacher collects the questions before the visit.", expertToSchool: "Each group presents its sketch for one minute.", remote: "The teacher sends the questions through the authorised representative; students do not contact the expert." },
      },
      design: { name: "Design and test", text: "Students choose one change, build the model and compare it with the control." },
      recommend: { name: "Evidence-based recommendation", text: "Students recommend only what their data supports, and keep it separate from what they saw or heard." },
      assess: { name: "Assess with GSCA", text: "Each student is assessed individually with a proposed rubric that has not been validated." },
    },
    journeyRule: "If a visit gives no observation that students use in their design or recommendation, do not hold it.",
    costTitle: "Free does not mean without cost",
    costs: ["Programme fee: may be free, subsidised or charged. Do not assume every partner can offer it free.", "Transport: can be a large cost for distant schools. Check before asking.", "Supervision: accompanying teachers and cover for their classes.", "Delivery: the expert's time, materials and coordination.", "Proposed: subsidies go first to distant or less-resourced schools. The funding source is not decided."],
    guardTitle: "Governance and safeguarding",
    guard: ["LocalConnect does not replace KPM procedures for visit approval, safety and governance. Approval comes first.", "Communication is only between teachers and authorised representatives of the organisation.", "Experts do not contact students directly and are never alone with them.", "The teacher is present and responsible throughout, including in remote sessions.", "No student name or detail is given to a partner through GreenSTEM."],
    refTitle: "Real references, not partners",
    refIntro: "These organisations have not been contacted. Their facilities, costs and availability are not confirmed.",
    refSource: "Source, checked",
    refOthers: "Other categories to explore: environmental education centres, local authorities and industry outreach programmes.",
  },
};

export const MOBILISE_TEXT: Record<Lang, Words> = { ms, en };
