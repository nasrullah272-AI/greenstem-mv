import type { StageId } from "../journey";
import type { ItemGap, Justification, Missing, QuestionId, RecommendationId } from "../readiness";
import type { Lang } from "./index";

/** Wording for the journey bar and Classroom Readiness (T15b), kept in one place for proofreading. */
type Words = {
  bar: { label: string; stages: Record<StageId, string>; notBuilt: string; demo: string; done: string };
  title: string;
  intro: string;
  draftTitle: string;
  draft: string;
  exampleButton: string;
  exampleNote: string;
  exampleOn: string;
  clear: string;
  classTitle: string;
  classNote: string;
  realityTitle: string;
  privacy: string;
  numbers: Record<"students" | "thermometers" | "boxes", { label: string; hint: string }>;
  questions: Record<QuestionId, { label: string; hint?: string; options: Record<string, string> }>;
  missing: Record<Missing, string>;
  missingTitle: string;
  resultTitle: string;
  resultIntro: string;
  recommended: string;
  yourChoice: string;
  change: string;
  recommendations: Record<RecommendationId, { title: string; options: Record<string, string>; reasons: Record<string, string>; warnings?: Record<string, string>; whatChanges: string }>;
  warningTitle: string;
  justify: { title: string; pending: string; options: Record<Justification, string>; given: string };
  gaps: { title: string; none: string; essential: string; optional: string; items: Record<ItemGap["item"], string>; notCounted: string };
  shared: { title: string; items: string[]; keepOwn: string };
  countTitle: string;
  countHead: [string, string, string, string];
  countItems: { thermometers: string; boxes: string };
  countText: string;
  avoided: string;
  ladderTitle: string;
  ladder: string[];
  services: string;
  basicsCounted: string;
  investigations: { label: string; hint: string };
  instruments: string;
  judgeTitle: string;
  judge: string[];
  next: { openLesson: string; form: string; mobilise: string; unavailable: string };
  carry: { title: string; edit: string; gap: string; noGap: string; pathwayNotOffered: string; shortVersion: string; transform: string; supportGraph: string };
};

const ms: Words = {
  bar: {
    label: "Perjalanan GreenSTEM",
    stages: { identify: "Kenal pasti", assess: "Nilai kesediaan", plan: "Rancang", mobilise: "Gerakkan sumber", connect: "Hubungkan", deliver: "Laksana", measure: "Ukur", improve: "Tambah baik" },
    notBuilt: "Belum dibina",
    demo: "Demonstrasi",
    done: "selesai",
  },
  title: "Kesediaan Bilik Darjah",
  intro: "Padankan pelajaran yang anda mahu dengan masa, alatan dan sokongan yang benar-benar ada. Setiap cadangan disertakan sebab, dan anda boleh mengubahnya.",
  draftTitle: "Peraturan draf.",
  draft: "Cadangan dibuat oleh peraturan tetap, bukan AI. Peraturan ini belum disemak oleh guru atau pakar keselamatan. Tiada skor diberikan, dan cadangan ini tidak mengesahkan keselamatan atau pematuhan kurikulum.",
  exampleButton: "Muat contoh Cool School",
  exampleNote: "Kelas rekaan untuk demonstrasi. Ia menggantikan pilihan di halaman ini.",
  exampleOn: "Contoh rekaan: data kelas ini SINTETIK dan tidak mewakili mana-mana sekolah.",
  clear: "Kosongkan semua",
  classTitle: "1 · Pelajaran anda",
  classNote: "Ditanya sekali sahaja. Pilihan ini terus digunakan dalam Pembina Pelajaran.",
  realityTitle: "2 · Keadaan sebenar kelas",
  privacy: "Jangan masukkan nama murid atau sekolah. Jawapan kekal dalam ingatan pelayar ini dan hilang apabila halaman dimuat semula.",
  numbers: {
    students: { label: "Bilangan murid", hint: "1 hingga 60" },
    thermometers: { label: "Termometer yang berfungsi", hint: "Kira yang ada di semua makmal sekolah, bukan merkuri." },
    boxes: { label: "Kotak atau model kelas yang seragam", hint: "Termasuk model yang disimpan dari kelas terdahulu." },
  },
  questions: {
    pathway: { label: "Laluan yang anda suka", options: { recommend: "Cadangkan untuk saya", explore: "Siasat (Explore)", engineer: "Reka bentuk (Engineer)", transform: "Transformasi (Transform)" } },
    basics: { label: "Alatan asas yang berfungsi untuk topik ini", options: { none: "Tiada", some: "Sebahagian", enough: "Cukup untuk semua kumpulan" } },
    sensors: { label: "Sensor digital suhu atau kelembapan yang berfungsi", options: { no: "Tiada", yes: "Ada" } },
    preparation: { label: "Masa persediaan yang anda ada", options: { under30: "Kurang 30 minit", "30to60": "30 hingga 59 minit", over60: "60 minit atau lebih" } },
    when: { label: "Bila pelajaran ini diajar", options: { thisWeek: "Minggu ini", later: "Kemudian" } },
    internet: { label: "Internet di bilik darjah", options: { none: "Tiada", weak: "Lemah", good: "Baik" } },
    experience: { label: "Pengalaman anda dengan pengajaran inkuiri", options: { new: "Baharu", some: "Sedikit", confident: "Yakin" } },
    helper: { label: "Pembantu makmal atau rakan sekerja boleh membantu", options: { no: "Tidak", yes: "Ya" } },
    needs: { label: "Ada murid yang memerlukan sokongan akses atau bahasa", hint: "Ya atau tidak sahaja. Jangan namakan sesiapa.", options: { no: "Tidak", yes: "Ya" } },
  },
  missing: {
    class: "Tingkatan, topik, standard, tempoh dan tahap kebolehan", students: "Bilangan murid", thermometers: "Termometer", boxes: "Kotak", pathway: "Laluan", basics: "Alatan asas",
    sensors: "Sensor", preparation: "Masa persediaan", when: "Bila diajar", internet: "Internet", experience: "Pengalaman", helper: "Bantuan", needs: "Sokongan murid",
  },
  missingTitle: "Cadangan muncul selepas anda melengkapkan:",
  resultTitle: "3 · Cadangan untuk kelas ini",
  resultIntro: "Ubah mana-mana cadangan. Cadangan selepasnya dikira semula.",
  recommended: "Cadangan",
  yourChoice: "Pilihan anda",
  change: "Ubah",
  recommendations: {
    pathway: {
      title: "Laluan pelajaran",
      options: { explore: "Siasat (Explore)", engineerShort: "Reka bentuk, versi pendek", engineerFull: "Reka bentuk, versi penuh", transform: "Transformasi (Transform)" },
      reasons: {
        asked: "Anda memilih laluan ini.",
        explore: "{minutes} minit tidak cukup untuk membina, menguji dan menambah baik dengan selamat.",
        engineerShort: "{minutes} minit cukup untuk satu ujian reka bentuk. Penambahbaikan dilakar sahaja.",
        engineerFull: "{minutes} minit cukup untuk dua pelajaran: siasat dan reka bentuk, kemudian bina, uji dan cadangkan.",
        notEnoughTime: "Laluan pilihan anda memerlukan sekurang-kurangnya {needed} minit.",
        transform: "Anda memilih laluan ini. Ia memerlukan masalah tempatan yang sebenar dan rakan yang bersetuju. Pelajaran sedia untuk laluan ini belum ada.",
      },
      warnings: {
        tooShort: "Pelajaran ini {minutes} minit. Laluan ini memerlukan sekurang-kurangnya {needed} minit. Bahagikan kepada beberapa pelajaran, atau pilih laluan yang lebih pendek.",
      },
      whatChanges: "Tempoh pelajaran atau laluan pilihan anda.",
    },
    grouping: {
      title: "Susunan kumpulan",
      options: { own: "Setiap kumpulan ada kawalan sendiri", shared: "Beberapa kumpulan berkongsi model kawalan", larger: "Kumpulan lebih besar dengan peranan", classTest: "Satu ujian untuk seluruh kelas" },
      reasons: {
        own: "{have} termometer cukup untuk {groups} kumpulan, dua bagi setiap kumpulan.",
        shared: "Kekalkan {groups} kumpulan dan setiap reka bentuk. Sehingga {share} kumpulan berkongsi satu model kawalan, jadi {need} termometer cukup, bukan {ideal}. Semua kotak mesti diuji bersebelahan pada masa yang sama.",
        larger: "{have} termometer cukup untuk {groups} kumpulan, sehingga {size} murid setiap satu. Beri setiap murid satu peranan.",
        classTest: "{have} termometer hanya cukup untuk satu ujian kelas minggu ini. Setiap kumpulan masih meramal, mereka bentuk di atas kertas dan menganalisis data yang sama.",
        arrange: "{have} termometer tidak cukup untuk kumpulan yang munasabah saiznya. Pelajaran ini diajar kemudian, jadi dapatkan {short} lagi dahulu.",
        cannotMeasure: "{have} termometer tidak cukup untuk membandingkan dua model. Dapatkan {short} lagi, atau ubah tarikh. Jangan ganti ukuran dengan data rekaan.",
        basics_enough: "Anda menyatakan alatan cukup untuk semua kumpulan.",
        basics_some: "Alatan tidak cukup untuk semua kumpulan. Beri setiap murid satu peranan.",
        basics_none: "Tanpa alatan, mulakan dengan satu ujian kelas selepas alatan diperoleh.",
      },
      warnings: {
        createsShort: "Susunan ini kekurangan {short} termometer. Ia tidak boleh dijalankan sehingga alatan itu diperoleh.",
      },
      whatChanges: "Bilangan murid, termometer yang berfungsi atau tarikh pelajaran.",
    },
    resources: {
      title: "Tahap sumber",
      options: { essential: "Asas (Essential)", enhanced: "Dipertingkat (Enhanced)", advanced: "Lanjutan (Advanced)" },
      reasons: {
        investigations: "Soalan tambahan yang dipilih memerlukan alat khusus. Pelajaran teras tetap lengkap tanpanya.",
        extraTime: "Sediakan masa tambahan di luar pelajaran ini.",
        noSensors: "Pembelajaran teras tidak memerlukan sensor digital.",
        sensorsNew: "Sensor ada, tetapi anda baharu dengan pendekatan ini. Mulakan dengan alatan biasa.",
        sensorsWork: "Sensor sekolah boleh memberi bacaan yang lebih kerap. Pembelajaran teras tetap sama.",
      },
      warnings: {
        optionalGap: "Alat khusus ini ialah pilihan sahaja: selesaikan alatan asas dahulu.",
        checkFirst: "Semak dahulu sama ada sekolah sudah mempunyai alat ini. Tiada pinjaman dicadangkan sebelum itu.",
      },
      whatChanges: "Sensor yang berfungsi atau pengalaman anda.",
    },
    source: {
      title: "Punca alatan yang kurang",
      options: { assets: "Aset sekolah sedia ada", substitute: "Pengganti selamat atau bahan terpakai", kitDirect: "KitDirect (cadangan)", kitShare: "KitShare (cadangan)" },
      reasons: {
        assets: "Alatan yang ada mencukupi untuk susunan ini. Tiada pinjaman atau pembelian diperlukan.",
        boxesShort: "{short} kotak seragam lagi diperlukan. Kumpulkan kotak terpakai yang sama saiz sebelum membeli.",
        someShort: "Semak makmal lain dan gunakan pengganti yang selamat sebelum membeli.",
        basicShort: "{short} termometer lagi diperlukan selepas alatan sekolah dan susunan kumpulan dipertimbangkan. Termometer ialah alatan asas yang kerap digunakan, jadi ia sesuai disimpan di sekolah.",
        basicNone: "Tiada alatan asas yang berfungsi. Senaraikan keperluan dahulu. Alatan yang kerap digunakan sesuai disimpan di sekolah; alatan khusus sesuai dikongsi.",
        sensorsLater: "Alat khusus ialah kekurangan pilihan yang berasingan. KitShare (cadangan) boleh dipertimbangkan selepas alatan asas selesai.",
        specialist: "Alatan asas mencukupi. Alat yang masih tiada ialah alat khusus mudah alih yang sekali-sekala digunakan, jadi akses bersama wajar dipertimbangkan. Perkongsian tidak semestinya lebih murah.",
        tooLate: "Ia mungkin tidak tiba minggu ini. Pertimbangkan susunan lain atau ubah tarikh.",
      },
      warnings: {
        stillShort: "Aset sekolah tidak mencukupi. Kekurangan asas masih belum selesai.",
        noSubstitute: "Tiada pengganti biasa untuk termometer yang boleh memberi ukuran sah. Kekurangan itu masih belum selesai.",
        specialistPurchase: "Membeli alat khusus yang jarang digunakan melangkau pilihan akses bersama. Kos penuh, tentukuran dan kekerapan guna perlu dinilai.", assetsEnough: "Aset sedia ada mencukupi. Pilihan ini melebihi keperluan pelajaran.",
        substituteFirst: "Pengganti atau bahan terpakai sudah memadai untuk pelajaran ini.",
      },
      whatChanges: "Susunan kumpulan, tahap sumber atau bilangan alatan yang berfungsi.",
    },
    preparation: {
      title: "Persediaan guru",
      options: { self: "Guru menyediakan sendiri", helper: "Dikongsi dengan pembantu", premade: "Model siap yang boleh diguna semula" },
      reasons: {
        kept: "Kotak atau model sudah mencukupi. Periksa keadaannya dan cuba ujian sekali.",
        timeEnough: "Persediaan pertama dianggarkan {base} minit (anggaran, belum diukur). Masa anda mencukupi.",
        timeEnoughGeneral: "Anda ada sekurang-kurangnya 60 minit.",
        helper: "Persediaan pertama dianggarkan {base} minit (anggaran, belum diukur). Kongsi kerja memotong dan memadankan termometer.",
        helperGeneral: "Masa anda terhad dan bantuan ada.",
        premade: "Persediaan pertama dianggarkan {base} minit (anggaran, belum diukur), lebih daripada masa anda. Simpan model selepas digunakan supaya kelas berikutnya tidak perlu memotong semula, atau pinjam set siap apabila perkhidmatan itu wujud.",
        premadeGeneral: "Masa anda terhad. Gunakan bahan siap yang boleh disimpan untuk kelas berikutnya.",
        shortMovesWork: "Versi pendek memindahkan sebahagian kerja kepada anda: ujian padanan dibuat sebelum kelas.",
      },
      warnings: {
        notEnoughTime: "Masa anda kurang daripada 60 minit dan model belum disediakan.",
        noHelper: "Anda menyatakan tiada pembantu.",
      },
      whatChanges: "Model yang disimpan, masa persediaan atau bantuan.",
    },
    support: {
      title: "Sokongan untuk guru",
      options: { independent: "Mengajar sendiri dengan panduan", colleague: "Rakan sekerja bersama anda", technical: "Bantuan teknikal" },
      reasons: {
        new: "Anda baharu dengan pendekatan ini. Sokongan ditambah; cabaran untuk murid tidak dikurangkan.",
        some: "Baca panduan bergambar dan cuba kedua-dua ujian sekali sebelum kelas.",
        confident: "Anda yakin dengan pendekatan ini. Ujian percubaan sebelum kelas masih diperlukan.",
        gapAlone: "Alatan tidak cukup dan tiada pembantu. Minta bantuan panitia Sains atau makmal untuk mendapatkannya.",
        sensorsAlone: "Alat digital memerlukan persediaan teknikal dan tiada pembantu.",
      },
      whatChanges: "Pengalaman, bantuan atau alatan yang kurang.",
    },
    learning: {
      title: "Sokongan untuk murid",
      options: { core: "Aktiviti teras", support: "Teras dengan sokongan", extension: "Teras dengan pengayaan" },
      reasons: {
        needs: "Ada murid yang memerlukan sokongan. Gunakan arahan bergambar, rangka ayat hipotesis dan graf berskala. Anda menentukan penyesuaian bagi setiap murid.",
        low: "Gunakan rangka ayat hipotesis, graf berskala dan peranan yang jelas. Soalan utama tetap sama.",
        high: "Tambah pengiraan kadar perubahan dan rancangan ujian di kelas sebenar.",
        core: "Mulakan dengan aktiviti teras. Bahan sokongan dan pengayaan ada dalam panduan.",
      },
      warnings: {
        needsStated: "Anda menyatakan ada murid yang memerlukan sokongan. Sediakan juga bahan sokongan.",
      },
      whatChanges: "Tahap kebolehan atau keperluan sokongan murid.",
    },
    delivery: {
      title: "Pengajaran dan pentaksiran",
      options: { offline: "Luar talian", online: "Dalam talian, dengan sandaran luar talian" },
      reasons: {
        weak: "Muat turun kandungan luar talian, atau cetak lembaran kerja dan rubrik, sebelum kelas. Slaid, lembaran kerja dan rubrik tidak memerlukan internet.",
        good: "Internet baik, tetapi muat turun kandungan luar talian juga. Pelajaran tidak patut bergantung pada sambungan.",
      },
      warnings: {
        weakInternet: "Internet di bilik darjah tidak baik. Muat turun kandungan luar talian dahulu.",
      },
      whatChanges: "Internet di bilik darjah.",
    },
  },
  countTitle: "Alatan untuk susunan yang dipilih",
  countHead: ["Alatan", "Ada", "Perlu", "Kurang"],
  countItems: { thermometers: "Termometer yang berfungsi", boxes: "Kotak seragam" },
  countText: "{groups} kumpulan, sehingga {size} murid setiap satu; {controls} model kawalan.",
  avoided: "Kawalan bagi setiap kumpulan memerlukan {ideal} termometer, {avoided} lebih daripada yang ada. Susunan yang dipilih tidak memerlukan pembelian untuk pelajaran ini. Penjimatan sebenar belum dibuktikan, dan guru Sains perlu mengesahkan bahawa ujian ini masih adil.",
  warningTitle: "Semak dahulu",
  justify: {
    title: "Mengapa melebihi aset yang ada?",
    pending: "Pilihan anda ({choice}) berkuat kuasa selepas anda memilih satu sebab. Cadangan asal kekal buat masa ini.",
    options: { unreliable: "Alatan sedia ada tidak boleh dipercayai", frequent: "Beberapa kelas akan kerap menggunakannya", access: "Keperluan akses murid", science: "Kawalan bagi setiap kumpulan memberi bukti yang lebih baik" },
    given: "Sebab anda",
  },
  gaps: {
    title: "Kekurangan yang belum selesai", none: "Tiada kekurangan yang dikira.", essential: "Asas", optional: "Pilihan",
    items: { thermometers: "{short} termometer", boxes: "{short} kotak seragam", basics: "alatan asas untuk topik ini", camera: "kamera terma", loggers: "pencatat data suhu", sensors: "sensor digital suhu atau kelembapan", anemometer: "anemometer", lightMeter: "meter cahaya" },
    notCounted: "Kiraan terperinci hanya ada untuk cabaran haba Cool School. Untuk topik lain, senaraikan sendiri setiap alatan.",
  },
  shared: {
    title: "Syarat untuk berkongsi kawalan",
    items: ["Uji semua kotak tanpa perubahan dahulu. Jika model kawalan memanas secara berbeza daripada kotak kumpulan, jangan kongsi.", "Letakkan kawalan di tengah kotak yang berkongsi dengannya, supaya semuanya menerima haba yang setara.", "Gunakan masa mula, tempoh, kedudukan termometer dan termometer yang dipadankan yang sama.", "Ulang ujian, tukar kedudukan kotak, dan bandingkan keputusan antara kumpulan."],
    keepOwn: "Belum disemak oleh guru Sains atau diuji secara fizikal. Kawalan bagi setiap kumpulan kekal sebagai pilihan dan memberi bukti yang lebih kukuh.",
  },
  ladderTitle: "Aset dahulu, beli kemudian",
  ladder: ["Guna alatan sekolah yang berfungsi", "Ubah susunan kumpulan", "Guna pengganti yang selamat", "Kongsi alatan khusus (KitShare)", "Beli alatan asas yang kerap digunakan (KitDirect)"],
  services: "KitShare dan KitDirect ialah perkhidmatan yang dicadangkan. Ia belum wujud, dan perkongsian tidak semestinya lebih murah.",
  basicsCounted: "Radas makmal biasa dan bahan binaan lain",
  investigations: { label: "Soalan tambahan untuk disiasat (pilihan)", hint: "Setiap soalan memerlukan satu alat khusus. Biarkan kosong untuk laluan asas." },
  instruments: "Alat khusus yang sudah ada dan berfungsi di sekolah",
  judgeTitle: "Hanya anda boleh memutuskan",
  judge: ["Sama ada bilik, sumber haba dan aktiviti ini selamat untuk kelas anda", "Penyesuaian bagi setiap murid", "Sama ada pelajaran ini sepadan dengan DSKP yang rasmi", "Sama ada alatan yang dikira benar-benar berfungsi"],
  next: { openLesson: "Buka pelajaran Cool School", form: "Teruskan ke Pembina Pelajaran", mobilise: "Gerakkan sumber", unavailable: "Pelajaran sedia tidak dapat dibuka sekarang. Muat turun kandungan luar talian semasa dalam talian, atau guna salinan kendiri." },
  carry: {
    title: "Daripada Kesediaan Bilik Darjah",
    edit: "Ubah",
    gap: "kurang {thermometers} termometer, {boxes} kotak",
    noGap: "alatan mencukupi",
    pathwayNotOffered: "Penjanaan AI untuk laluan ini belum dibuka. Borang ini menjana pelajaran biasa. Untuk cabaran reka bentuk, buka pelajaran Cool School yang sedia ada.",
    shortVersion: "Gunakan versi pendek 60 minit dalam Panduan Mengajar.",
    transform: "Pelajaran sedia ini ialah laluan Reka bentuk, bukan Transformasi.",
    supportGraph: "Graf berskala ada dalam panduan aktiviti bergambar.",
  },
};

const en: Words = {
  bar: {
    label: "The GreenSTEM journey",
    stages: { identify: "Identify", assess: "Assess", plan: "Plan", mobilise: "Mobilise", connect: "Connect", deliver: "Deliver", measure: "Measure", improve: "Improve" },
    notBuilt: "Not built yet",
    demo: "Demonstration",
    done: "done",
  },
  title: "Classroom Readiness",
  intro: "Match the lesson you want with the time, equipment and support you really have. Every recommendation gives its reason, and you can change it.",
  draftTitle: "Draft rules.",
  draft: "Recommendations come from fixed rules, not AI. No teacher or safety specialist has reviewed the rules yet. There is no score, and nothing here confirms safety or curriculum compliance.",
  exampleButton: "Load the Cool School example",
  exampleNote: "An invented class for demonstration. It replaces the choices on this page.",
  exampleOn: "Invented example: this class data is SYNTHETIC and describes no real school.",
  clear: "Clear everything",
  classTitle: "1 · Your lesson",
  classNote: "Asked once only. These choices carry on into the Lesson Builder.",
  realityTitle: "2 · What the class really has",
  privacy: "Do not enter student or school names. Answers stay in this browser's memory and disappear when the page is reloaded.",
  numbers: {
    students: { label: "Number of students", hint: "1 to 60" },
    thermometers: { label: "Working thermometers", hint: "Count those in every school laboratory, not mercury ones." },
    boxes: { label: "Matching boxes or model classrooms", hint: "Include models kept from an earlier class." },
  },
  questions: {
    pathway: { label: "Pathway you prefer", options: { recommend: "Recommend for me", explore: "Explore", engineer: "Engineer", transform: "Transform" } },
    basics: { label: "Working basic equipment for this topic", options: { none: "None", some: "Some", enough: "Enough for every group" } },
    sensors: { label: "Working digital temperature or humidity sensors", options: { no: "None", yes: "Yes" } },
    preparation: { label: "Preparation time you have", options: { under30: "Under 30 minutes", "30to60": "30 to 59 minutes", over60: "60 minutes or more" } },
    when: { label: "When you will teach this", options: { thisWeek: "This week", later: "Later" } },
    internet: { label: "Internet in the classroom", options: { none: "None", weak: "Weak", good: "Good" } },
    experience: { label: "Your experience with inquiry teaching", options: { new: "New to it", some: "Some", confident: "Confident" } },
    helper: { label: "A laboratory assistant or colleague can help", options: { no: "No", yes: "Yes" } },
    needs: { label: "Some students need access or language support", hint: "Yes or no only. Do not name anyone.", options: { no: "No", yes: "Yes" } },
  },
  missing: {
    class: "Form, topic, standard, duration and ability", students: "Number of students", thermometers: "Thermometers", boxes: "Boxes", pathway: "Pathway", basics: "Basic equipment",
    sensors: "Sensors", preparation: "Preparation time", when: "When taught", internet: "Internet", experience: "Experience", helper: "Help", needs: "Student support",
  },
  missingTitle: "Recommendations appear once you complete:",
  resultTitle: "3 · Recommendations for this class",
  resultIntro: "Change any of them. The ones that follow are worked out again.",
  recommended: "Recommended",
  yourChoice: "Your choice",
  change: "Change",
  recommendations: {
    pathway: {
      title: "Lesson pathway",
      options: { explore: "Explore", engineerShort: "Engineer, short version", engineerFull: "Engineer, full version", transform: "Transform" },
      reasons: {
        asked: "You chose this pathway.",
        explore: "{minutes} minutes is not enough to build, test and improve safely.",
        engineerShort: "{minutes} minutes is enough for one design test. The improvement is only sketched.",
        engineerFull: "{minutes} minutes is enough for two lessons: investigate and design, then build, test and recommend.",
        notEnoughTime: "The pathway you prefer needs at least {needed} minutes.",
        transform: "You chose this pathway. It needs a real local problem and a partner who has agreed. No ready-made lesson exists for it yet.",
      },
      warnings: {
        tooShort: "The lesson is {minutes} minutes. This pathway needs at least {needed}. Split it over more lessons, or choose a shorter pathway.",
      },
      whatChanges: "The lesson time or the pathway you prefer.",
    },
    grouping: {
      title: "Group arrangement",
      options: { own: "Each group has its own control", shared: "Groups share a control model", larger: "Larger groups with roles", classTest: "One test for the whole class" },
      reasons: {
        own: "{have} thermometers are enough for {groups} groups, two for each group.",
        shared: "Keep {groups} groups and every design. Up to {share} groups share one control model, so {need} thermometers are enough, not {ideal}. All boxes must be tested side by side at the same time.",
        larger: "{have} thermometers are enough for {groups} groups of up to {size} students. Give every student a role.",
        classTest: "{have} thermometers allow only one class test this week. Every group still predicts, designs on paper and analyses the same data.",
        arrange: "{have} thermometers are not enough for groups of a sensible size. The lesson is later, so obtain {short} more first.",
        cannotMeasure: "{have} thermometers cannot compare two models. Obtain {short} more, or move the date. Do not replace measurements with invented data.",
        basics_enough: "You said there is enough equipment for every group.",
        basics_some: "There is not enough equipment for every group. Give every student a role.",
        basics_none: "Without equipment, start with one class test once some is obtained.",
      },
      warnings: {
        createsShort: "This arrangement is {short} thermometers short. It cannot run until they are obtained.",
      },
      whatChanges: "The number of students, working thermometers or the lesson date.",
    },
    resources: {
      title: "Resource level",
      options: { essential: "Essential", enhanced: "Enhanced", advanced: "Advanced" },
      reasons: {
        investigations: "The extra questions you chose need specialist instruments. The core lesson is still complete without them.",
        extraTime: "Allow extra time beyond this lesson.",
        noSensors: "The core learning does not need digital sensors.",
        sensorsNew: "Sensors are available, but this approach is new to you. Start with ordinary equipment.",
        sensorsWork: "The school's sensors can give more frequent readings. The core learning stays the same.",
      },
      warnings: {
        optionalGap: "The specialist instruments are optional: resolve the basic equipment first.",
        checkFirst: "First check whether the school already has these instruments. No loan is suggested before that.",
      },
      whatChanges: "Working sensors or your experience.",
    },
    source: {
      title: "Where missing items come from",
      options: { assets: "Existing school assets", substitute: "Safe substitute or reused items", kitDirect: "KitDirect (proposed)", kitShare: "KitShare (proposed)" },
      reasons: {
        assets: "The equipment you have is enough for this arrangement. No loan or purchase is needed.",
        boxesShort: "{short} more matching boxes are needed. Collect used boxes of the same size before buying any.",
        someShort: "Check other laboratories and use a safe substitute before buying.",
        basicShort: "{short} more thermometers are needed after school equipment and grouping are considered. Thermometers are basic and often used, so they suit being kept at the school.",
        basicNone: "No basic equipment works. List what is needed first. Items used often suit the school; specialist items suit sharing.",
        sensorsLater: "Specialist instruments are a separate, optional gap. KitShare (proposed) can be considered once the basic equipment is settled.",
        specialist: "Basic equipment is enough. What is still missing is portable specialist equipment used now and then, so shared access is worth considering. Sharing is not always cheaper.",
        tooLate: "They may not arrive this week. Consider another arrangement or move the date.",
      },
      warnings: {
        stillShort: "School assets are not enough. The essential gap is still open.",
        noSubstitute: "No ordinary substitute for a thermometer gives a valid measurement. That gap is still open.",
        specialistPurchase: "Buying rarely used specialist equipment skips shared access. Weigh the full cost, calibration and how often it will be used.", assetsEnough: "Existing assets are enough. This choice goes beyond what the lesson needs.",
        substituteFirst: "A substitute or reused items are enough for this lesson.",
      },
      whatChanges: "The group arrangement, resource level or number of working items.",
    },
    preparation: {
      title: "Teacher preparation",
      options: { self: "The teacher prepares alone", helper: "Shared with a helper", premade: "Ready-made models that can be reused" },
      reasons: {
        kept: "There are enough boxes or models. Check their condition and try the test once.",
        timeEnough: "First-time preparation is estimated at {base} minutes (an estimate, not measured). You have enough time.",
        timeEnoughGeneral: "You have at least 60 minutes.",
        helper: "First-time preparation is estimated at {base} minutes (an estimate, not measured). Share the cutting and the matching of thermometers.",
        helperGeneral: "Your time is limited and help is available.",
        premade: "First-time preparation is estimated at {base} minutes (an estimate, not measured), more than you have. Keep the models after use so the next class needs no cutting, or borrow a ready-made set once such a service exists.",
        premadeGeneral: "Your time is limited. Use ready-made items that can be kept for the next class.",
        shortMovesWork: "The short version moves some work to you: the matched test is done before class.",
      },
      warnings: {
        notEnoughTime: "You have under 60 minutes and the models are not made yet.",
        noHelper: "You said no helper is available.",
      },
      whatChanges: "Models kept from before, preparation time or help.",
    },
    support: {
      title: "Support for the teacher",
      options: { independent: "Teach alone with the guide", colleague: "A colleague with you", technical: "Technical help" },
      reasons: {
        new: "This approach is new to you. Support is added; the challenge for students is not reduced.",
        some: "Read the picture guide and try both tests once before class.",
        confident: "You are confident with this approach. A trial before class is still needed.",
        gapAlone: "Equipment is short and there is no helper. Ask the Science panel or laboratory for help to obtain it.",
        sensorsAlone: "Digital instruments need technical setting up and there is no helper.",
      },
      whatChanges: "Your experience, help, or missing equipment.",
    },
    learning: {
      title: "Support for students",
      options: { core: "Core activity", support: "Core with support", extension: "Core with extension" },
      reasons: {
        needs: "Some students need support. Use the picture instructions, the hypothesis frame and the graph with scales. You decide the adjustments for each student.",
        low: "Use the hypothesis frame, the graph with scales and clear roles. The main question stays the same.",
        high: "Add the rate of change and a plan for testing a real classroom.",
        core: "Start with the core activity. Support and extension are in the guide.",
      },
      warnings: {
        needsStated: "You said some students need support. Prepare the support material too.",
      },
      whatChanges: "Student ability or support needs.",
    },
    delivery: {
      title: "Teaching and assessment",
      options: { offline: "Offline", online: "Online, with an offline backup" },
      reasons: {
        weak: "Download the offline content, or print the worksheet and rubric, before class. Slides, worksheet and rubric need no internet.",
        good: "The internet is good, but download the offline content too. A lesson should not depend on the connection.",
      },
      warnings: {
        weakInternet: "The classroom internet is not good. Download the offline content first.",
      },
      whatChanges: "The internet in the classroom.",
    },
  },
  countTitle: "Equipment for the chosen arrangement",
  countHead: ["Item", "Have", "Need", "Short"],
  countItems: { thermometers: "Working thermometers", boxes: "Matching boxes" },
  countText: "{groups} groups of up to {size} students; {controls} control models.",
  avoided: "A control for every group needs {ideal} thermometers, {avoided} more than the school has. The chosen arrangement needs no purchase for this lesson. No real saving has been shown, and a Science teacher must confirm that the test is still fair.",
  warningTitle: "Check first",
  justify: {
    title: "Why go beyond existing assets?",
    pending: "Your choice ({choice}) takes effect once you pick a reason. The original recommendation stays for now.",
    options: { unreliable: "Existing items are not reliable", frequent: "Several classes will use it often", access: "Students' access needs", science: "A control for each group gives better evidence" },
    given: "Your reason",
  },
  gaps: {
    title: "Gaps still open", none: "No counted gap.", essential: "Essential", optional: "Optional",
    items: { thermometers: "{short} thermometers", boxes: "{short} matching boxes", basics: "basic equipment for this topic", camera: "thermal camera", loggers: "temperature data logger", sensors: "digital temperature or humidity sensors", anemometer: "anemometer", lightMeter: "light meter" },
    notCounted: "Detailed counts exist only for the Cool School heat challenge. For other topics, list each item yourself.",
  },
  shared: {
    title: "Conditions for sharing a control",
    items: ["Test all boxes unchanged first. If the control model warms differently from a group's box, do not share it.", "Place the control in the middle of the boxes that share it, so that all receive comparable heat.", "Use the same start time, duration, thermometer position and matched thermometers.", "Repeat the test, swap the boxes' places, and compare results between groups."],
    keepOwn: "Not yet reviewed by a Science teacher or tried physically. A control for each group stays available and gives stronger evidence.",
  },
  ladderTitle: "Asset First, Purchase Last",
  ladder: ["Use school equipment that works", "Change the grouping", "Use a safe substitute", "Share specialist equipment (KitShare)", "Buy basic items used often (KitDirect)"],
  services: "KitShare and KitDirect are proposed services. They do not exist yet, and sharing is not always cheaper.",
  basicsCounted: "Other standard apparatus and construction materials",
  investigations: { label: "Extra questions to investigate (optional)", hint: "Each question needs one specialist instrument. Leave blank for the basic pathway." },
  instruments: "Specialist instruments the school already has, in working order",
  judgeTitle: "Only you can judge",
  judge: ["Whether the room, heat source and activity are safe for your class", "Adjustments for each student", "Whether the lesson matches the official DSKP", "Whether the equipment you counted really works"],
  next: { openLesson: "Open the Cool School lesson", form: "Continue to the Lesson Builder", mobilise: "Mobilise resources", unavailable: "The ready-made lesson cannot be opened now. Download the offline content while online, or use the standalone copy." },
  carry: {
    title: "From Classroom Readiness",
    edit: "Change",
    gap: "short of {thermometers} thermometers, {boxes} boxes",
    noGap: "enough equipment",
    pathwayNotOffered: "AI generation for this pathway is not open yet. This form makes an ordinary lesson. For a design challenge, open the ready-made Cool School lesson.",
    shortVersion: "Use the 60-minute short version in the Teaching Guide.",
    transform: "This ready-made lesson is an Engineer lesson, not a Transform one.",
    supportGraph: "The graph with scales is in the activity guide in pictures.",
  },
};

export const JOURNEY_TEXT: Record<Lang, Words> = { ms, en };
