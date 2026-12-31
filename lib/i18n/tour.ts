import type { Outcome } from "../decision";
import type { AreaId } from "../scenario";
import type { TourId } from "../tour";
import type { Lang } from "./index";

/** Words of the one-minute KPM demonstration. Few, because they are read from the back of a room. */
type Words = {
  open: string; close: string; next: string; decide: string; back: string; end: string; step: string;
  steps: Record<TourId, { label: string; title: string; ask: string }>;
  real: { schools: string; students: string; weeks: string; planned: string; confirmed: string; note: string };
  gap: { choose: string; help: Record<AreaId, string>; met: string; waiting: string; target: string; before: string; after: string; same: string; note: string };
  breakdown: { choose: string; leave: string; repair: string; served: string; students: string; each: string; lost: string; saved: string; start: string };
  rules: { choose: string; option: string; each: string; prep: string; spend: string; result: string; then: string; waiting: string; next: Record<Exclude<Outcome, "insufficient">, string>; person: string };
};

export const TOUR_TEXT: Record<Lang, Words> = {
  ms: {
    open: "Demo 1 minit", close: "Tutup demo", next: "Seterusnya", decide: "Buat keputusan", back: "Sebelumnya", end: "Tamat", step: "{n} / {all}",
    steps: {
      real: { label: "Keadaan sebenar", title: "Perintis belum bermula", ask: "KPM nampak keadaan sebenar dahulu." },
      gap: { label: "Simulasi 1,500 sekolah · angka rekaan", title: "Siapa yang masih tertinggal?", ask: "Kawasan mana perlu dibantu dahulu?" },
      breakdown: { label: "Simulator What-if · andaian", title: "Satu kit rosak. Apa berlaku?", ask: "Biarkan, atau baiki segera?" },
      rules: { label: "Contoh keputusan perintis · angka rekaan", title: "Teruskan, ubah suai atau berhenti?", ask: "Peraturan mencadangkan. KPM memutuskan." },
    },
    real: { schools: "sekolah dicadangkan", students: "murid dirancang", weeks: "minggu", planned: "dirancang", confirmed: "perkara kesediaan disahkan", note: "Prestasi belum diukur. Dana belum diluluskan." },
    gap: { choose: "Bantu dahulu:", help: { urban: "Bandar", rural: "Luar bandar", remote: "Pedalaman" }, met: "permintaan dipenuhi", waiting: "sekolah belum dapat kit", target: "Sasaran {n}%", before: "Pilih satu kawasan.", after: "{n} lagi sekolah mendapat kit.", same: "Kawasan ini sudah mencapai sasaran. Angka tidak berubah.", note: "Kiraan jika sasaran 95% dicapai. Bukan ramalan." },
    breakdown: { choose: "Keputusan:", leave: "Biarkan: 4 minggu", repair: "Baiki dalam 3 minggu", served: "sekolah dapat giliran", students: "murid terlibat", each: "kos setiap sekolah", lost: "Satu sekolah hilang giliran.", saved: "Semua sekolah kekal dapat giliran.", start: "Kit 1 rosak selepas pinjaman pertama." },
    rules: { choose: "Jika sekolah yang selesai:", option: "{n} sekolah", each: "kos setiap sekolah selesai", prep: "masa penyediaan guru", spend: "dibelanjakan", result: "Cadangan peraturan", then: "Langkah seterusnya", waiting: "Pilih satu keputusan perintis.", next: { continue: "Replikasi: 18–24 sekolah", adapt: "Baiki, kemudian uji semula", pause: "Jangan luaskan" }, person: "Peraturan cadangan, bukan dasar rasmi." },
  },
  en: {
    open: "1-minute demo", close: "Close the demo", next: "Next", decide: "Make the decision", back: "Back", end: "End", step: "{n} / {all}",
    steps: {
      real: { label: "Actual position", title: "The pilot has not started", ask: "KPM sees the real position first." },
      gap: { label: "1,500-school simulation · invented figures", title: "Who is still left out?", ask: "Which area needs help first?" },
      breakdown: { label: "What-if Simulator · assumptions", title: "One kit breaks. What happens?", ask: "Leave it, or repair it quickly?" },
      rules: { label: "Example pilot result · invented figures", title: "Continue, adapt or stop?", ask: "The rules suggest. KPM decides." },
    },
    real: { schools: "proposed schools", students: "planned students", weeks: "weeks", planned: "planned", confirmed: "readiness items confirmed", note: "Performance not measured. Funding not approved." },
    gap: { choose: "Help first:", help: { urban: "Urban", rural: "Rural", remote: "Remote" }, met: "of requests met", waiting: "schools still without a kit", target: "Target {n}%", before: "Choose one area.", after: "{n} more schools get a kit.", same: "This area is already at the target. The figures do not change.", note: "Worked out as if the 95% target is reached. Not a forecast." },
    breakdown: { choose: "Decision:", leave: "Leave it: 4 weeks", repair: "Repair within 3 weeks", served: "schools get a turn", students: "students take part", each: "cost for each school", lost: "One school loses its turn.", saved: "Every school keeps its turn.", start: "Kit 1 breaks after its first loan." },
    rules: { choose: "If this many schools complete:", option: "{n} schools", each: "cost for each completed school", prep: "teachers' preparation time", spend: "spent", result: "What the rules suggest", then: "Next step", waiting: "Choose one pilot result.", next: { continue: "Replication: 18–24 schools", adapt: "Fix it, then test again", pause: "Do not expand" }, person: "Proposed rules, not official policy." },
  },
};
