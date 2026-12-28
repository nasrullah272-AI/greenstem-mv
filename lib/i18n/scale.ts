import type { IndicatorId } from "../performance";
import type { SCALE_QUESTIONS, Side } from "../whatif";
import type { Lang } from "./index";

type ScaleQuestion = (typeof SCALE_QUESTIONS)[number];
export type QuestionText = { name: string; axis: string; y: string; a: string; b: string; now: string; reading: { changed: string; result: Record<Side, string>; threshold: string; action: Record<Side, string> } };
/** Wording of the invented 1,500-school scenario (SPEC 18.27): What-if at scale, trends, hubs and the recommendation. */
type Words = {
  mode: { label: string; real: string; sim: string };
  headline: string;
  hubs: { title: string; each: string; at: string; below: string; count: string };
  against: string; from: string;
  explore: { title: string; pick: string; trend: string; quarter: string; target: string; do: string; all: string; competency: string; spend: string };
  actions: Record<Exclude<IndicatorId, "idle" | "serviceable" | "schoolsPerKit" | "maintenance" | "costPerUse">, string>;
  whatif: { intro: string; costs: string; costsText: string; full: string; questions: Record<ScaleQuestion, QuestionText> };
  rec: { title: string; threeTitle: string; three: [string, string][]; changeTitle: string; head: [string, string, string, string]; rows: { competency: string; prep: string; use: string; met: string; remote: string }; minutes: string; noTarget: string; yes: string; no: string; holds: string; askTitle: string; ask: string; askText: string; below: string };
};

export const SCALE_TEXT: Record<Lang, Words> = {
  ms: {
    mode: { label: "Paparan", real: "Keadaan sebenar", sim: "Simulasi 1,500 sekolah" },
    headline: "Murid menunjukkan perkembangan dan kit digunakan dengan baik. Sekolah pedalaman perlu dibantu dahulu.",
    hubs: { title: "Di mana permintaan dipenuhi?", each: "Setiap titik ialah satu hab", at: "95% atau lebih", below: "Di bawah 95%", count: "{n} daripada {all} hab" },
    against: "Berbanding sasaran cadangan", from: "Suku 1: {n}%",
    explore: { title: "Trend dan tindakan", pick: "Pilih penunjuk", trend: "{name}, terkumpul setiap suku tahun (%)", quarter: "Suku {n}", target: "Sasaran cadangan {n}%", do: "Tindakan yang dicadangkan", all: "Semua butiran: garis dasar, sasaran, sumber dan pelapor", competency: "Bahagian murid yang menunjukkan kriteria yang dipersetujui, sebelum dan selepas (%)", spend: "Had RM50,000 ialah untuk perintis sahaja. Senario ini menggunakan kos model tahun pertama: {total}." },
    actions: {
      competency: "Bantu kompetensi yang paling lemah dahulu. Jangan kaitkan perubahan dengan GreenSTEM tanpa kumpulan perbandingan.",
      prepTime: "Teruskan. Kongsi rancangan pelajaran yang paling banyak digunakan.",
      utilisation: "Teruskan. Kekalkan kira-kira 20 sekolah bagi setiap hab, dan jangan tambah kit.",
      fulfilment: "Purata menyembunyikan jurang: sekolah pedalaman hanya 87.1%. Baiki penghantaran di sana dahulu.",
      access: "Tutup semua jurang alat asas sebelum meminjamkan kit khusus.",
      onTime: "Teruskan, dan semak laluan ke pedalaman.",
      functional: "Baiki atau ganti sebelum pinjaman seterusnya.",
      inventory: "Kira semula dan betulkan rekod jika ada perbezaan.",
      spend: "Dapatkan kos perkhidmatan sebenar sebelum sebarang komitmen.",
    },
    whatif: {
      intro: "Satu soalan, satu andaian, satu graf. 1,500 sekolah, angka rekaan.", costs: "Jumlah kos kitar hayat, 1,500 sekolah", costsText: "75 hab, 225 kit, RM18,000 perkhidmatan bagi setiap hab setahun. Angka ilustrasi.", full: "Model penuh: 12 sekolah, semua andaian",
      questions: {
        schools: { name: "Lebih banyak atau kurang sekolah menyertai?", axis: "Sekolah yang menyertai", y: "Jumlah kos lima tahun", a: "A. Milik sekolah", b: "B. Hab dikongsi", now: "Senario asal {x} sekolah", reading: { changed: "{x} sekolah menyertai, dengan 20 sekolah bagi setiap hab.", result: { aLower: "Hab dikongsi {gap} lebih mahal daripada milik sekolah dalam lima tahun.", equal: "Kos kedua-duanya sama dalam lima tahun.", bLower: "Hab dikongsi {gap} lebih rendah daripada milik sekolah dalam lima tahun. Ini perbezaan ilustrasi, bukan penjimatan." }, threshold: "Berkongsi lebih murah hanya apabila setiap hab melayani lebih daripada 15 sekolah.", action: { aLower: "Terlalu sedikit sekolah bagi satu hab. Gabungkan dengan hab berdekatan.", equal: "Bandingkan akses dan kebolehpercayaan, bukan kos sahaja.", bLower: "Luaskan berperingkat, selepas sekolah pedalaman mencapai 95%." } } },
        perHub: { name: "Setiap hab melayani lebih banyak sekolah?", axis: "Sekolah bagi setiap hab", y: "Kos setiap sekolah dalam lima tahun", a: "A. Milik sekolah", b: "B. Hab dikongsi", now: "Senario asal {x} sekolah", reading: { changed: "Setiap hab melayani {x} sekolah dengan tiga kit.", result: { aLower: "Setiap sekolah menelan {gap} lebih di bawah hab dikongsi.", equal: "Kos setiap sekolah adalah sama.", bLower: "Setiap sekolah menelan {gap} kurang di bawah hab dikongsi." }, threshold: "Kos sama pada {t} sekolah bagi setiap hab. Tiga kit hanya memberi 27 slot setahun.", action: { aLower: "Terima saiz ini hanya jika perjalanan terlalu jauh.", equal: "Tidak lebih mahal daripada memiliki, tetapi kit kurang digunakan.", bLower: "Kekalkan saiz ini di kawasan yang mudah dihubungi. Tinggalkan slot untuk kerosakan." } } },
        kits: { name: "Hab mempunyai lebih banyak atau kurang kit?", axis: "Kit bagi setiap hab", y: "Pinjaman setahun", a: "Pinjaman diperlukan", b: "Pinjaman yang mungkin", now: "Senario asal {x} kit", reading: { changed: "Setiap hab mempunyai {x} kit.", result: { aLower: "{b} pinjaman boleh dibuat bagi {a} yang diperlukan. Kapasiti mencukupi.", equal: "Pinjaman yang mungkin sama dengan yang diperlukan.", bLower: "Hanya {b} pinjaman boleh dibuat bagi {a} yang diperlukan." }, threshold: "Tiga kit ialah bilangan terkecil yang memenuhi sasaran cadangan 95%.", action: { aLower: "Jangan tambah melebihi tiga kit tanpa permintaan sebenar. Kit tambahan mungkin terbiar.", equal: "Tiada ruang untuk kerosakan. Semak masa henti.", bLower: "Terlalu sedikit. Tambah kit atau kurangkan sekolah bagi setiap hab." } } },
        hubService: { name: "Kos perkhidmatan setiap hab berubah?", axis: "Kos perkhidmatan setahun bagi setiap hab", y: "Jumlah kos lima tahun", a: "A. Milik sekolah", b: "B. Hab dikongsi", now: "Senario asal {x}", reading: { changed: "Setiap hab menelan {x} setahun untuk perkhidmatan.", result: { aLower: "Hab dikongsi {gap} lebih mahal daripada milik sekolah dalam lima tahun.", equal: "Kos kedua-duanya sama dalam lima tahun.", bLower: "Hab dikongsi {gap} lebih rendah daripada milik sekolah dalam lima tahun. Ini perbezaan ilustrasi, bukan penjimatan." }, threshold: "Kos sama pada {t} bagi setiap hab setahun.", action: { aLower: "Runding semula, atau biarkan sekolah memiliki kit yang paling kerap digunakan.", equal: "Kos tidak lagi menentukan. Bandingkan kebolehpercayaan.", bLower: "Jadikan titik sama itu sebagai harga perkhidmatan tertinggi dalam rundingan." } } },
        hubUses: { name: "Kit lebih kerap digunakan, atau terbiar?", axis: "Penggunaan setahun bagi setiap hab", y: "Kos setiap penggunaan dipenuhi", a: "A. Milik sekolah", b: "B. Hab dikongsi", now: "Senario asal kira-kira {x}", reading: { changed: "Setiap hab memenuhi {x} penggunaan setahun.", result: { aLower: "Setiap penggunaan {gap} lebih mahal melalui hab dikongsi.", equal: "Kos setiap penggunaan adalah sama.", bLower: "Setiap penggunaan {gap} lebih murah melalui hab dikongsi." }, threshold: "Kos sama pada {t} penggunaan bagi setiap hab, jika sekolah menggunakan alat sendiri sekali setahun. Ia bukan had sejagat.", action: { aLower: "Semak permintaan, jadual dan lokasi sebelum membeli. Jangan jana permintaan.", equal: "Semak permintaan sebenar.", bLower: "Nilai lebih baik bagi setiap penggunaan. Ini tidak membuktikan pembelajaran lebih baik." } } },
        students: { name: "Kurang murid mengambil bahagian?", axis: "Murid yang menyertai", y: "Kos tahun pertama bagi setiap murid", a: "", b: "Kos setiap murid", now: "Senario asal {x} murid", reading: { changed: "{x} murid menyertai. Jumlah kos tidak berubah.", result: { aLower: "Kos setiap murid naik kepada {b}, {gap} lebih tinggi.", equal: "Kos setiap murid ialah {b}.", bLower: "Kos setiap murid turun kepada {b}, {gap} lebih rendah." }, threshold: "Belum ada had. Kos setiap murid yang boleh diterima perlu dipersetujui.", action: { aLower: "Semak penyertaan dan liputan kelas sebelum bayaran seterusnya.", equal: "Persetujui kos tertinggi bagi setiap murid.", bLower: "Pastikan guru dan kit masih mencukupi." } } },
      },
    },
    rec: {
      title: "Teruskan. Baiki akses pedalaman sebelum meluaskan.", threeTitle: "Tiga tindakan",
      three: [["Kekalkan hab dikongsi", "Kos model lima tahun {shared}, berbanding {own} jika setiap sekolah memiliki kit."], ["Baiki penghantaran ke pedalaman", "Simpan kit ganti di setiap hab pedalaman. Guna LocalConnect jika penghantaran sukar."], ["Kemudian luaskan berperingkat", "Tambah sekolah hanya selepas pedalaman mencapai 95%."]],
      changeTitle: "Apa yang berubah dalam simulasi", head: ["", "Mula", "Selepas setahun", "Sasaran cadangan"], rows: { competency: "Pemikiran sistem, murid berpadanan", prep: "Penyediaan setiap pelajaran", use: "Slot kit digunakan", met: "Permintaan dipenuhi, semua sekolah", remote: "Permintaan dipenuhi, pedalaman" }, minutes: "{n} minit", noTarget: "Belum dipersetujui", yes: "{t}: tercapai", no: "{t}: belum tercapai",
      holds: "Perbezaan kos ini hanya benar jika perkhidmatan kekal di bawah {limit} bagi setiap hab setahun, dengan kira-kira 20 sekolah bagi setiap hab.",
      askTitle: "Apa yang sebenarnya diminta sekarang", ask: "Perintis bersyarat 12 bulan di 12 sekolah, sehingga RM50,000, selepas lapan syarat dipenuhi.", askText: "Perintis menguji sama ada corak ini benar. Simulasi ini bukan bukti untuk pelaksanaan nasional.", below: "Tadbir urus sebenar yang dicadangkan",
    },
  },
  en: {
    mode: { label: "View", real: "Actual position", sim: "1,500-school simulation" },
    headline: "Students show growth and kits are well used. Remote schools need help next.",
    hubs: { title: "Where were requests met?", each: "Each dot is one hub", at: "95% or more", below: "Below 95%", count: "{n} of {all} hubs" },
    against: "Against the proposed targets", from: "Quarter 1: {n}%",
    explore: { title: "Trends and actions", pick: "Choose an indicator", trend: "{name}, cumulative each quarter (%)", quarter: "Quarter {n}", target: "Proposed target {n}%", do: "Recommended action", all: "Every detail: baseline, target, source and reporter", competency: "Share of students showing the agreed criterion, before and after (%)", spend: "The RM50,000 limit is for the pilot only. This scenario uses a modelled first-year cost: {total}." },
    actions: {
      competency: "Support the weakest competency first. Do not credit GreenSTEM without a comparison group.",
      prepTime: "Continue. Share the lesson plans teachers use most.",
      utilisation: "Continue. Keep about 20 schools for each hub, and add no kits.",
      fulfilment: "The average hides a gap: remote schools reached only 87.1%. Fix delivery there first.",
      access: "Close every gap in essential equipment before lending specialist kits.",
      onTime: "Continue, and review the remote routes.",
      functional: "Repair or replace before the next loan.",
      inventory: "Recount and correct the record where it differs.",
      spend: "Get real service costs before making any commitment.",
    },
    whatif: {
      intro: "One question, one assumption, one graph. 1,500 schools, invented figures.", costs: "Total lifecycle cost, 1,500 schools", costsText: "75 hubs, 225 kits, RM18,000 of service for each hub a year. Illustrative figures.", full: "Full model: 12 schools, every assumption",
      questions: {
        schools: { name: "More or fewer schools join?", axis: "Schools taking part", y: "Total cost over five years", a: "A. School-owned", b: "B. Shared hubs", now: "Original scenario {x} schools", reading: { changed: "{x} schools take part, with 20 schools for each hub.", result: { aLower: "Shared hubs cost {gap} more than school-owned over five years.", equal: "Both cost the same over five years.", bLower: "Shared hubs cost {gap} less than school-owned over five years. This is an illustrative difference, not a saving." }, threshold: "Sharing costs less only when each hub serves more than 15 schools.", action: { aLower: "Too few schools for one hub. Join them to a nearby hub.", equal: "Compare access and reliability, not cost alone.", bLower: "Expand in stages, once remote schools reach 95%." } } },
        perHub: { name: "Each hub serves more schools?", axis: "Schools for each hub", y: "Cost for each school over five years", a: "A. School-owned", b: "B. Shared hubs", now: "Original scenario {x} schools", reading: { changed: "Each hub serves {x} schools with three kits.", result: { aLower: "Each school costs {gap} more under shared hubs.", equal: "Each school costs the same.", bLower: "Each school costs {gap} less under shared hubs." }, threshold: "Equal cost at {t} schools for each hub. Three kits give only 27 slots a year.", action: { aLower: "Accept this size only where travel is too far.", equal: "No dearer than owning, but the kits are underused.", bLower: "Keep this size where schools are easy to reach. Leave slots free for breakdowns." } } },
        kits: { name: "Hubs have more or fewer kits?", axis: "Kits for each hub", y: "Loans a year", a: "Loans needed", b: "Loans possible", now: "Original scenario {x} kits", reading: { changed: "Each hub has {x} kits.", result: { aLower: "{b} loans are possible for the {a} needed. Capacity is enough.", equal: "Loans possible equal loans needed.", bLower: "Only {b} loans are possible for the {a} needed." }, threshold: "Three kits is the fewest that meets the proposed 95% target.", action: { aLower: "Do not go above three kits without real demand. Extra kits may sit idle.", equal: "There is no room for breakdowns. Review downtime.", bLower: "Too few. Add kits, or lower the number of schools for each hub." } } },
        hubService: { name: "The service cost of each hub changes?", axis: "Service cost a year for each hub", y: "Total cost over five years", a: "A. School-owned", b: "B. Shared hubs", now: "Original scenario {x}", reading: { changed: "Service costs {x} a year for each hub.", result: { aLower: "Shared hubs cost {gap} more than school-owned over five years.", equal: "Both cost the same over five years.", bLower: "Shared hubs cost {gap} less than school-owned over five years. This is an illustrative difference, not a saving." }, threshold: "Equal cost at {t} a year for each hub.", action: { aLower: "Renegotiate, or let schools own the kits they use most.", equal: "Cost no longer decides. Compare reliability.", bLower: "Use the equal-cost point as the highest service price in any negotiation." } } },
        hubUses: { name: "Kits are used more, or sit idle?", axis: "Uses a year for each hub", y: "Cost for each fulfilled use", a: "A. School-owned", b: "B. Shared hubs", now: "Original scenario about {x}", reading: { changed: "Each hub fulfils {x} uses a year.", result: { aLower: "Each use costs {gap} more through shared hubs.", equal: "Each use costs the same.", bLower: "Each use costs {gap} less through shared hubs." }, threshold: "Equal cost at {t} uses for each hub, if a school uses its own set once a year. It is not a universal limit.", action: { aLower: "Review demand, schedules and location before buying. Do not create demand.", equal: "Check real demand.", bLower: "Better value for each use. It does not show better learning." } } },
        students: { name: "Fewer students take part?", axis: "Students taking part", y: "First-year cost for each student", a: "", b: "Cost for each student", now: "Original scenario {x} students", reading: { changed: "{x} students take part. The total cost does not change.", result: { aLower: "The cost for each student rises to {b}, {gap} higher.", equal: "The cost for each student is {b}.", bLower: "The cost for each student falls to {b}, {gap} lower." }, threshold: "There is no limit yet. An acceptable cost for each student must be agreed.", action: { aLower: "Review participation and class coverage before the next payment.", equal: "Agree the highest cost for each student.", bLower: "Check that teachers and kits are still enough." } } },
      },
    },
    rec: {
      title: "Continue. Fix remote access before scaling.", threeTitle: "Three actions",
      three: [["Keep the shared hubs", "Modelled five-year cost of {shared}, against {own} if every school owned a kit."], ["Fix delivery to remote schools", "Hold a spare kit in each remote hub. Use LocalConnect where delivery is hard."], ["Then expand in stages", "Add schools only after remote schools reach 95%."]],
      changeTitle: "What changed in the simulation", head: ["", "Start", "After one year", "Proposed target"], rows: { competency: "Systems thinking, matched students", prep: "Preparation for each lesson", use: "Kit slots used", met: "Requests met, all schools", remote: "Requests met, remote schools" }, minutes: "{n} minutes", noTarget: "Not yet agreed", yes: "{t}: met", no: "{t}: not met",
      holds: "This cost difference holds only while service stays below {limit} for each hub a year, with about 20 schools for each hub.",
      askTitle: "What is actually asked for now", ask: "A conditional 12-month pilot in 12 schools, up to RM50,000, once the eight conditions are met.", askText: "The pilot tests whether these patterns are real. This simulation is not evidence for national rollout.", below: "The real governance proposal",
    },
  },
};
