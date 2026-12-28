import type { Lang } from "./index";

/** Wording of the three-month pilot in six schools (SPEC 18.28): its timetable, what it can answer and what it cannot. */
type Words = {
  name: string; intro: string; axis: string; weeks: string; week: string; kit: string; away: string; missed: string; free: string; planned: string; summary: string;
  changed: { none: string; some: string }; result: { all: string; some: string }; threshold: string; action: { none: string; late: string; missed: string };
  answers: string; answerItems: string[]; cannot: string; cannotItems: string[]; story: string; steps: [string, string][]; legacy: string; legacyNote: string;
};
export const PILOT_TEXT: Record<Lang, Words> = {
  ms: {
    name: "Jika satu kit rosak atau lewat, siapa terlepas giliran?", intro: "Enam sekolah, dua kit, tiga minggu bagi setiap sekolah. Rancangan sahaja; tiada sekolah telah dipilih.",
    axis: "Kit 1 tidak dapat digunakan selepas pinjaman pertama", weeks: "{n} minggu", week: "Minggu", kit: "Kit {n}", away: "Tidak dapat digunakan", missed: "Terlepas giliran", free: "Masa lapang", planned: "Rancangan asal: tiada kelewatan", summary: "{n} daripada {all} sekolah mendapat giliran",
    changed: { none: "Kedua-dua kit bergerak mengikut jadual.", some: "Kit 1 tidak dapat digunakan selama {n} minggu selepas sekolah pertama." },
    result: { all: "Semua enam sekolah mendapat giliran. Pinjaman terakhir tamat pada minggu {w}.", some: "{n} daripada 6 sekolah mendapat giliran. Kira-kira {p} murid tidak merasai siasatan dengan kit." },
    threshold: "Di atas kertas, jadual menampung sehingga {t} minggu. Selepas masa hantar dan semak, ruang sebenar kira-kira 1.8 minggu.",
    action: { none: "Gunakan tiga minggu terakhir untuk tugasan selepas, penilaian dan pembaikan.", late: "Masa penilaian semakin singkat. Pendekkan urusan hantar dan semak, bukan masa murid.", missed: "Sediakan alat ganti atau akses fasiliti melalui LocalConnect. Sekolah pedalaman didahulukan supaya tidak menanggung kelewatan." },
    answers: "Apa yang perintis ini boleh jawab", answerItems: ["Adakah masa penyediaan guru berkurang?", "Bolehkah satu kit bergerak antara tiga sekolah, lengkap dan tepat masa?", "Bolehkah guru melihat bukti ESD dalam PBD biasa tanpa kerja tambahan?", "Berapakah kos perkhidmatan sebenar bagi setiap pinjaman?", "Adakah setiap sekolah menjawab cadangan murid dengan sebab?"],
    cannot: "Apa yang tidak boleh dibuktikan", cannotItems: ["Bahawa GreenSTEM menyebabkan peningkatan: tiada kumpulan perbandingan.", "Penggunaan setahun, ketahanan kit atau kos kitar hayat.", "Penjimatan elektrik atau wang.", "Bahawa pelaksanaan nasional wajar."],
    story: "Pengalaman murid di setiap sekolah", steps: [["Kenal pasti", "Satu masalah kelestarian sebenar: bilik yang panas di sekolah sendiri."], ["Siasat", "Ukur dengan alat STEM dan uji penyelesaian."], ["Berbincang dengan pakar", "Jika ada pakar, dia mencabar andaian murid, bukan memberi ceramah."], ["Nilai", "Bandingkan bukti dan penyelesaian lain."], ["Cadangkan", "Bentangkan cadangan kepada wakil sekolah."], ["Dengar jawapan", "Sekolah memberi keputusan dan sebab."], ["Renung", "Fikirkan apa yang boleh dibaiki."]],
    legacy: "Senario arkib: perbandingan 12 sekolah", legacyNote: "Senario terdahulu dengan 12 sekolah. Titik sama RM13,500 hanya benar untuk senario ini. Ia bukan perintis, dan bukan parameter keputusan semasa.",
  },
  en: {
    name: "If a kit breaks or arrives late, who misses a turn?", intro: "Six schools, two kits, three weeks for each school. A plan only; no school has been chosen.",
    axis: "Kit 1 is out of use after its first loan", weeks: "{n} weeks", week: "Week", kit: "Kit {n}", away: "Out of use", missed: "Misses its turn", free: "Free time", planned: "Original plan: no delay", summary: "{n} of {all} schools get a turn",
    changed: { none: "Both kits move on schedule.", some: "Kit 1 is out of use for {n} weeks after the first school." },
    result: { all: "All six schools get a turn. The last loan ends in week {w}.", some: "{n} of 6 schools get a turn. About {p} students do not investigate with a kit." },
    threshold: "On paper, the timetable absorbs up to {t} weeks. After handovers and checks, the real room is about 1.8 weeks.",
    action: { none: "Use the last three weeks for the after-task, evaluation and repairs.", late: "Time for evaluation is shrinking. Shorten delivery and checking, not the students' time.", missed: "Hold spare instruments, or arrange facility access through LocalConnect. Remote schools go first so that they do not carry the delay." },
    answers: "What this pilot can answer", answerItems: ["Does teachers' preparation time fall?", "Can one kit move between three schools, complete and on time?", "Can teachers see ESD evidence in ordinary PBD without extra work?", "What does the service really cost for each loan?", "Does every school answer its students' recommendations, with a reason?"],
    cannot: "What it cannot prove", cannotItems: ["That GreenSTEM caused an improvement: there is no comparison group.", "A year's use, how long kits last or lifecycle cost.", "Savings in electricity or money.", "That national rollout is justified."],
    story: "What students do in every school", steps: [["Identify", "A real sustainability problem: a hot room in their own school."], ["Investigate", "Measure with STEM equipment and test solutions."], ["Talk with an expert", "Where one is available, the expert challenges their assumptions. It is not a talk."], ["Evaluate", "Compare the evidence and other solutions."], ["Recommend", "Present a recommendation to a school representative."], ["Hear the answer", "The school gives a decision and a reason."], ["Reflect", "Think about what could be better."]],
    legacy: "Archived scenario: the 12-school comparison", legacyNote: "An earlier scenario with 12 schools. Its RM13,500 break-even holds only here. It is not the pilot, and not a current decision figure.",
  },
};
