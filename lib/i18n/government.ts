import type { Lang } from "./index";

export const AREAS = ["pilot", "outcomes", "resources", "partners", "equity", "finance", "value", "governance"] as const;
export type Area = (typeof AREAS)[number];

/** Government Workspace (V3.1): a short view for a programme owner, and the illustrative service contract. */
type Words = {
  title: string;
  intro: string;
  areasTitle: string;
  areas: Record<Area, { name: string; now: string; open: string }>;
  noOutcome: string;
  allTitle: string;
  tab: string;
  contract: {
    title: string;
    intro: string;
    yearly: string;
    yearlyText: string;
    committed: string;
    committedText: string;
    total: string;
    totalText: string;
    lineTitle: string;
    pilot: string;
    pilotText: string;
    decide: string;
    term: string;
    after: string;
    afterText: string;
    year: string;
    compareTitle: string;
    now: string;
    equal: string;
    noEqual: string;
    difference: string;
    more: string;
    less: string;
    early: string;
    dutiesTitle: string;
    duties: string[];
    dutiesNote: string;
    precedentTitle: string;
    precedent: string;
    source: string;
    read: string;
    base: string;
  };
};

export const GOVERNMENT_TEXT: Record<Lang, Words> = {
  ms: {
    title: "Ruang Kerja Kerajaan",
    intro: "Apa yang diketahui, apa yang belum, dan keputusan mana yang boleh dipertahankan sekarang.",
    areasTitle: "Lapan bidang keputusan",
    areas: {
      pilot: { name: "Perancangan perintis", now: "{schools} sekolah, {pupils} murid dirancang. Belum diluluskan.", open: "Lihat senario perintis" },
      outcomes: { name: "Hasil pembelajaran", now: "Belum diukur. Rekod rekaan sahaja: {change} mata peratusan, {n} pasangan lengkap.", open: "Lihat petunjuk" },
      resources: { name: "Penggunaan sumber", now: "{needed} permintaan dalam {slots} slot pinjaman setahun: {percent}%.", open: "Lihat kapasiti" },
      partners: { name: "Peluang kerjasama", now: "{n} organisasi sebenar disenaraikan. Tiada satu pun rakan kongsi.", open: "Lihat LocalConnect" },
      equity: { name: "Ekuiti", now: "Belum diukur. Sasaran: akses untuk {target}% sekolah yang dirancang.", open: "Lihat petunjuk" },
      finance: { name: "Analisis kewangan", now: "Dalam lima tahun, berkongsi menelan {pool} lebih, dan perkhidmatan {provider} lebih, daripada memiliki.", open: "Buka simulator" },
      value: { name: "Nilai awam lestari", now: "Lima dimensi. Tiada skor keseluruhan, kerana banyak yang belum diketahui.", open: "Lihat dimensi" },
      governance: { name: "Tadbir urus dan keputusan", now: "{n} perkara mesti ditunjukkan sebelum perintis.", open: "Lihat syarat" },
    },
    noOutcome: "Tiada hasil program sebenar dipaparkan di sini, kerana belum ada program.",
    allTitle: "Bukti penuh di sebalik paparan ini",
    tab: "Kontrak lima tahun",
    contract: {
      title: "Model C: alatan sebagai perkhidmatan, selama lima tahun",
      intro: "Pembekal menyimpan dan menyelenggara alat khusus. Sekolah membayar untuk akses. Bil tahunan kelihatan kecil, tetapi tandatangan mengikat keseluruhan tempoh.",
      yearly: "Dibayar setiap tahun, {n} sekolah", yearlyText: "{fee} bagi setiap sekolah setahun, kira-kira {month} sebulan",
      committed: "Komitmen jika ditandatangani, 60 bulan", committedText: "Yuran perkhidmatan sahaja, {n} sekolah",
      total: "Jumlah lima tahun, {n} sekolah", totalText: "Menambah {basic} pek asas dan {consumables} bahan habis guna",
      lineTitle: "Apa yang diminta sekarang, dan apa yang tidak",
      pilot: "Perintis yang dicadangkan", pilotText: "12 bulan, had {ceiling}, belum diluluskan", decide: "Nilai, kemudian putuskan", term: "Tempoh perkhidmatan yang mungkin, 60 bulan. Tidak diminta sekarang.", after: "Selepas tahun 5", afterText: "Keputusan baharu, bukan pembaharuan automatik", year: "Tahun {n}",
      compareTitle: "Dibandingkan dengan memiliki, dalam lima tahun", now: "Yuran andaian, setiap sekolah sebulan", equal: "Yuran yang menyamai kos memiliki", noEqual: "Tiada", difference: "Model C berbanding A", more: "{amount} lebih", less: "{amount} kurang",
      early: "Menamatkan kontrak lima tahun lebih awal mungkin masih meninggalkan bayaran. Itu bergantung pada syarat yang belum didraf atau diluluskan oleh sesiapa.",
      dutiesTitle: "Apa yang perlu dibeli oleh yuran itu", duties: ["Penghantaran dan kutipan", "Rekod tentukuran", "Pembaikan atau penggantian dalam masa yang ditetapkan", "Sokongan guru", "Pemeriksaan keselamatan", "Pengendalian data", "Pemulangan alatan pada akhir tempoh"], dutiesNote: "Obligasi yang mungkin dirundingkan, bukan perkhidmatan yang telah dipersetujui.",
      precedentTitle: "Contoh tempatan untuk tempoh, bukan untuk alatan", precedent: "Pajakan perkakasan komputer KPM Fasa 3 bagi Zon 7 (Johor) mempunyai pajakan 60 bulan dalam kontrak 65 bulan. Ini tidak menunjukkan bahawa susunan yang sama sesuai atau dibenarkan untuk alat STEM khusus. Lima tahun bukan had yang seragam.", source: "Halaman projek KPM", read: "dibaca pada 27 Disember 2026",
      base: "Senario ilustrasi dengan andaian asal simulator. Bukan sebut harga atau nilai yang diluluskan. Kontrak yang lebih panjang bergantung pada penilaian perintis, libat urus pasaran, syarat perolehan dan kelulusan.",
    },
  },
  en: {
    title: "Government Workspace",
    intro: "What is known, what is not, and which decision is defensible now.",
    areasTitle: "Eight decision areas",
    areas: {
      pilot: { name: "Pilot planning", now: "{schools} schools, {pupils} planned pupils. Not approved.", open: "See the pilot scenario" },
      outcomes: { name: "Educational outcomes", now: "Not measured. Invented records only: {change} percentage points, {n} complete pairs.", open: "See the indicators" },
      resources: { name: "Resource utilisation", now: "{needed} requests in {slots} loan slots a year: {percent}%.", open: "See capacity" },
      partners: { name: "Partnership opportunities", now: "{n} real organisations are listed. None is a partner.", open: "See LocalConnect" },
      equity: { name: "Equity", now: "Not measured. Target: access for {target}% of planned schools.", open: "See the indicators" },
      finance: { name: "Financial analysis", now: "Over five years, sharing costs {pool} more, and a service {provider} more, than owning.", open: "Open the simulator" },
      value: { name: "Sustainable public value", now: "Five dimensions. No overall score, because much is not yet known.", open: "See the dimensions" },
      governance: { name: "Governance and decisions", now: "{n} things must be shown before a pilot.", open: "See the conditions" },
    },
    noOutcome: "No real programme outcome is shown here, because there is no programme yet.",
    allTitle: "The full evidence behind this view",
    tab: "Five-year contract",
    contract: {
      title: "Model C: equipment as a service, over five years",
      intro: "A provider keeps and maintains the specialist equipment. Schools pay for access. The yearly bill looks small, but signing would commit the full term.",
      yearly: "Paid each year, {n} schools", yearlyText: "{fee} a school each year, about {month} a month",
      committed: "Committed if signed, 60 months", committedText: "Service fee only, for {n} schools",
      total: "Five-year total, {n} schools", totalText: "Adds {basic} basic packs and {consumables} consumables",
      lineTitle: "What is asked for now, and what is not",
      pilot: "Proposed pilot", pilotText: "12 months, {ceiling} ceiling, not approved", decide: "Evaluate, then decide", term: "Possible service term, 60 months. Not sought now.", after: "After year 5", afterText: "A new decision, not automatic renewal", year: "Year {n}",
      compareTitle: "Compared with owning, over five years", now: "Assumed fee, for each school a month", equal: "Fee that would equal owning", noEqual: "None", difference: "Model C compared with A", more: "{amount} more", less: "{amount} less",
      early: "Ending a five-year contract early may still leave payments to make. That depends on terms nobody has drafted or approved.",
      dutiesTitle: "What the fee would have to buy", duties: ["Delivery and collection", "Calibration records", "Repair or replacement within a set time", "Teacher support", "Safety checks", "Data handling", "Return of equipment at the end"], dutiesNote: "Possible obligations to negotiate, not services already agreed.",
      precedentTitle: "A Malaysian precedent for the length, not for the equipment", precedent: "KPM's Phase 3 lease of computer hardware for Zone 7 (Johor) has a 60-month lease inside a 65-month contract. This does not show that the same arrangement is suitable or authorised for specialist STEM equipment. Five years is not a universal limit.", source: "KPM project page", read: "read 27 December 2026",
      base: "An illustrative scenario on the simulator's original assumptions. Not a quotation or an approved value. A longer contract would depend on the pilot's evaluation, market engagement, procurement requirements and approval.",
    },
  },
};
