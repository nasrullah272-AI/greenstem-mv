import type { Lang } from "./index";

/** Wording of the three-month pilot in six schools (SPEC 18.28): its timetable, what it can answer and what it cannot. */
type Words = {
  name: string; intro: string; axis: string; weeks: string; week: string; kit: string; away: string; missed: string; free: string; planned: string; summary: string;
  changed: { none: string; some: string }; result: { all: string; some: string }; threshold: string; action: { none: string; late: string; missed: string };
  answers: string; answerItems: string[]; cannot: string; cannotItems: string[]; story: string; steps: [string, string][]; legacy: string; legacyNote: string;
};
export const PILOT_TEXT: Record<Lang, Words> = {
  ms: {
    name: "Perintis: jika satu kit rosak atau lewat, siapa terlepas giliran?", intro: "Enam sekolah, dua kit, tiga minggu bagi setiap sekolah. Rancangan sahaja; tiada sekolah telah dipilih.",
    axis: "Kit 1 tidak dapat digunakan selepas pinjaman pertama", weeks: "{n} minggu", week: "Minggu", kit: "Kit {n}", away: "Tidak dapat digunakan", missed: "Terlepas giliran", free: "Masa lapang", planned: "Rancangan asal: tiada kelewatan", summary: "{n} daripada {all} sekolah mendapat giliran",
    changed: { none: "Kedua-dua kit bergerak mengikut jadual.", some: "Kit 1 tidak dapat digunakan selama {n} minggu selepas sekolah pertama." },
    result: { all: "Semua enam sekolah mendapat giliran. Pinjaman terakhir tamat pada minggu {w}.", some: "{n} daripada 6 sekolah mendapat giliran. Kira-kira {p} murid tidak merasai siasatan dengan kit." },
    threshold: "Jadual boleh menampung kelewatan sehingga {t} minggu. Selepas itu, sekolah mula terlepas giliran.",
    action: { none: "Gunakan tiga minggu terakhir untuk tugasan selepas, penilaian dan pembaikan.", late: "Masa penilaian semakin singkat. Pendekkan urusan hantar dan semak, bukan masa murid.", missed: "Sediakan alat ganti atau akses fasiliti melalui LocalConnect. Sekolah pedalaman didahulukan supaya tidak menanggung kelewatan." },
    answers: "Apa yang perintis ini boleh jawab", answerItems: ["Adakah masa penyediaan guru berkurang?", "Bolehkah satu kit bergerak antara tiga sekolah, lengkap dan tepat masa?", "Bolehkah guru melihat bukti ESD dalam PBD biasa tanpa kerja tambahan?", "Berapakah kos perkhidmatan sebenar bagi setiap pinjaman?", "Berapa cadangan murid mendapat jawapan sekolah: laksana, ubah atau tolak, dengan sebab?"],
    cannot: "Apa yang tidak boleh dibuktikan", cannotItems: ["Bahawa GreenSTEM menyebabkan peningkatan: tiada kumpulan perbandingan.", "Penggunaan setahun, ketahanan kit atau kos kitar hayat.", "Penjimatan elektrik atau wang.", "Bahawa pelaksanaan nasional wajar."],
    story: "Pengalaman murid di setiap sekolah", steps: [["Masalah sebenar", "Murid memilih bilik yang panas di sekolah sendiri."], ["Siasatan sebenar", "Mereka mengukur bilik itu dengan kit dan menguji penyelesaian."], ["Maklum balas sebenar", "Seorang pakar menyoal reka bentuk mereka melalui LocalConnect."], ["Penerima sebenar", "Mereka membentangkan cadangan, dan sekolah memberi jawapan."]],
    legacy: "Laporan sokongan: perbandingan pemilikan asal", legacyNote: "Perbandingan ini mengekalkan 12 sekolah untuk membezakan model pemilikan. Ia bukan perintis, dan bukan sasaran lima tahun.",
  },
  en: {
    name: "Pilot: if a kit breaks or arrives late, who misses a turn?", intro: "Six schools, two kits, three weeks for each school. A plan only; no school has been chosen.",
    axis: "Kit 1 is out of use after its first loan", weeks: "{n} weeks", week: "Week", kit: "Kit {n}", away: "Out of use", missed: "Misses its turn", free: "Free time", planned: "Original plan: no delay", summary: "{n} of {all} schools get a turn",
    changed: { none: "Both kits move on schedule.", some: "Kit 1 is out of use for {n} weeks after the first school." },
    result: { all: "All six schools get a turn. The last loan ends in week {w}.", some: "{n} of 6 schools get a turn. About {p} students do not investigate with a kit." },
    threshold: "The timetable can absorb a delay of up to {t} weeks. After that, schools start to miss their turn.",
    action: { none: "Use the last three weeks for the after-task, evaluation and repairs.", late: "Time for evaluation is shrinking. Shorten delivery and checking, not the students' time.", missed: "Hold spare instruments, or arrange facility access through LocalConnect. Remote schools go first so that they do not carry the delay." },
    answers: "What this pilot can answer", answerItems: ["Does teachers' preparation time fall?", "Can one kit move between three schools, complete and on time?", "Can teachers see ESD evidence in ordinary PBD without extra work?", "What does the service really cost for each loan?", "How many student recommendations get an answer from the school: do it, change it or decline it, with a reason?"],
    cannot: "What it cannot prove", cannotItems: ["That GreenSTEM caused an improvement: there is no comparison group.", "A year's use, how long kits last or lifecycle cost.", "Savings in electricity or money.", "That national rollout is justified."],
    story: "What students do in every school", steps: [["A real problem", "Students choose a hot room in their own school."], ["A real investigation", "They measure that room with the kit and test solutions."], ["Real feedback", "An expert questions their design through LocalConnect."], ["A real audience", "They present a recommendation, and the school answers it."]],
    legacy: "Supporting report: the original ownership comparison", legacyNote: "This comparison holds 12 schools still, to tell ownership models apart. It is not the pilot, and not a five-year target.",
  },
};
