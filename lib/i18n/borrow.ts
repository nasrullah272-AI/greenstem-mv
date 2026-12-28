import type { Lang } from "./index";

/** How a teacher could borrow a kit (SPEC 18.23). A proposal: no loan system, stock or coordinator exists yet. */
type Words = {
  jump: string; title: string; badge: string; intro: string; steps: [string, string][]; list: string; none: string; copy: string; copyFailed: string; fallback: string; open: string; from: string;
  request: { title: string; science: string; items: string; group: string; blanks: string[]; fallback: string };
};
export const BORROW_TEXT: Record<Lang, Words> = {
  ms: {
    jump: "Cara meminjam",
    title: "Cara meminjam melalui GreenSTEM",
    badge: "CADANGAN",
    intro: "Cadangan untuk projek perintis. Sistem pinjaman sebenar belum wujud.",
    steps: [
      ["Semak", "GreenSTEM menyenaraikan hanya alat yang tiada di sekolah."],
      ["Minta", "Salin senarai di bawah. Isi tarikh dan tempat, kemudian beri kepada penyelaras."],
      ["Sahkan", "Penyelaras menyemak stok dan tarikh, kemudian memberi jawapan."],
      ["Terima dan guna", "Semak kandungan kit dengan senarainya, kemudian mengajar."],
      ["Pulangkan", "Penyelaras mengambil, memeriksa dan menyelenggara kit."],
    ],
    list: "Senarai permintaan anda",
    none: "Tiada alat perlu dipinjam untuk kelas ini. Gunakan alat sekolah.",
    copy: "Salin permintaan",
    copyFailed: "Salinan automatik tidak dibenarkan di sini. Pilih teks di atas dan salin sendiri.",
    fallback: "Jika kit tiada pada tarikh itu, teruskan pelajaran asas. Pentaksiran murid tidak terjejas.",
    open: "Belum diputuskan: siapa penyelaras, stok sebenar, tempoh notis dan tanggungjawab jika alat rosak.",
    from: "Lihat cara meminjam",
    request: {
      title: "PERMINTAAN PINJAMAN KIT (contoh, sistem pinjaman belum wujud)",
      science: "Kelas: Sains Tingkatan {form}, {students} murid",
      items: "Alat yang tiada di sekolah:",
      group: "Bilangan kumpulan: {n}",
      blanks: ["Tarikh guna: ____________", "Tarikh pulang: ____________", "Tempat: ____________"],
      fallback: "Jika kit tiada pada tarikh ini, kami akan meneruskan pelajaran asas.",
    },
  },
  en: {
    jump: "How to borrow",
    title: "How to borrow through GreenSTEM",
    badge: "PROPOSAL",
    intro: "A proposal for the pilot. No real loan system exists yet.",
    steps: [
      ["Check", "GreenSTEM lists only the equipment that the school does not have."],
      ["Ask", "Copy the list below. Fill in the dates and place, then give it to the coordinator."],
      ["Confirm", "The coordinator checks the stock and dates, then replies."],
      ["Receive and use", "Check the kit against its contents list, then teach."],
      ["Return", "The coordinator collects, checks and maintains the kit."],
    ],
    list: "Your request",
    none: "This class does not need to borrow anything. Use the school's equipment.",
    copy: "Copy the request",
    copyFailed: "Automatic copying is not allowed here. Select the text above and copy it yourself.",
    fallback: "If the kit is not available on that date, teach the basic lesson. Students' assessment is not affected.",
    open: "Not decided yet: who the coordinator is, the real stock, how much notice is needed, and who is responsible for damage.",
    from: "See how to borrow",
    request: {
      title: "KIT LOAN REQUEST (example, no loan system exists yet)",
      science: "Class: Form {form} Science, {students} students",
      items: "Equipment the school does not have:",
      group: "Number of groups: {n}",
      blanks: ["Date of use: ____________", "Return date: ____________", "Place: ____________"],
      fallback: "If the kit is not available on this date, we will teach the basic lesson.",
    },
  },
};
