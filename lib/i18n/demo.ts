import type { Lang } from "./index";

/** Captions for the guided demonstration. The audience sees them, so each is one plain claim that the screen supports. */
type Words = {
  start: string;
  label: string;
  step: string;
  next: string;
  previous: string;
  restart: string;
  exit: string;
  end: string;
  time: string;
  unavailable: string;
  unsaved: string;
  confirm: string;
  cancel: string;
  captions: Record<string, string>;
};
export const DEMO_TEXT: Record<Lang, Words> = {
  ms: {
    start: "Demo 3 minit", label: "Demonstrasi berpandu", step: "{n} / {all}", next: "Seterusnya", previous: "Sebelumnya", restart: "Mula semula demo", exit: "Keluar", end: "Tamat", time: "Masa",
    unavailable: "Demo tidak dapat dibuka: pelajaran contoh tidak tersedia di sini.",
    unsaved: "Demo menggantikan pelajaran yang belum disimpan.", confirm: "Mulakan juga", cancel: "Batal",
    captions: {
      need: "Kelestarian perlu bersambung dengan Sains, alat, komuniti dan bukti pembelajaran.",
      readiness: "Bermula dengan keadaan kelas sebenar. Alatan asas sekolah ini mencukupi.",
      lesson: "Satu cabaran kejuruteraan untuk kelas yang lebih sejuk. Pelajaran ini draf AI yang perlu disemak guru.",
      kit: "Soalan dahulu, alat kemudian. KitShare hanya untuk alat khusus yang sekolah tiada.",
      request: "Penyelaras mengurus logistik supaya guru boleh mengajar. Permintaan ini simulasi.",
      expert: "LocalConnect membawa seorang pakar kepada bukti murid. Rakan ini rekaan.",
      teach: "Panduan bergambar, slaid, lembaran kerja dan rubrik sedia digunakan tanpa internet.",
      assess: "Setiap murid ditaksir dengan bukti sendiri. GSCA belum disahkan, dan murid ini rekaan.",
      cost: "Berkongsi alat tidak semestinya lebih murah: pada 12 sekolah, ia lebih mahal dalam lima tahun.",
      scale: "Pada 20 sekolah, model B kurang kosnya, jika kos perkhidmatan yang sama masih mencukupi. Itu belum terbukti.",
      decision: "Cadangan: perintis bersyarat, bukan pelaksanaan seluruh negara.",
    },
  },
  en: {
    start: "3-minute demo", label: "Guided demonstration", step: "{n} / {all}", next: "Next", previous: "Back", restart: "Restart demo", exit: "Exit", end: "End", time: "Time",
    unavailable: "The demo cannot open: the example lesson is not available here.",
    unsaved: "The demo replaces a lesson that is not saved.", confirm: "Start anyway", cancel: "Cancel",
    captions: {
      need: "Sustainability must connect with Science, equipment, community and evidence of learning.",
      readiness: "It starts from the real classroom. This school has enough basic equipment.",
      lesson: "One engineering challenge for a cooler classroom. This lesson is an AI draft that a teacher must review.",
      kit: "The question first, then the instrument. KitShare is only for specialist items the school lacks.",
      request: "A coordinator handles logistics so that the teacher can teach. This request is simulated.",
      expert: "LocalConnect brings one expert to the students' evidence. This partner is invented.",
      teach: "Picture guide, slides, worksheet and rubric are ready to use without the internet.",
      assess: "Each student is assessed on their own evidence. GSCA is not validated, and this student is invented.",
      cost: "Sharing is not automatically cheaper: with 12 schools, it costs more over five years.",
      scale: "With 20 schools, model B costs less, if the same service cost is still enough. That is not proven.",
      decision: "Recommendation: a conditional pilot, not nationwide deployment.",
    },
  },
};
