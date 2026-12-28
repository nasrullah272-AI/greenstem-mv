import type { Lang } from "./index";

/** Government Workspace (V3.1): the illustrative service contract. The four views are in workspace.ts. */
type Words = {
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
