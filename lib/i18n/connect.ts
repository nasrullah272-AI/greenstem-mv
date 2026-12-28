import type { ArrangementId } from "../mobilise";
import type { CATEGORIES, Need, PROVENANCES } from "../opportunities";
import type { Lang } from "./index";

type Category = (typeof CATEGORIES)[number];
type Words = {
  title: string;
  intro: string;
  needTitle: string;
  needs: Record<Need, string>;
  fromClass: string;
  pickNeed: string;
  matches: string;
  real: string;
  invented: string;
  together: string;
  pickOrganisation: string;
  provenance: Record<(typeof PROVENANCES)[number], string>;
  categories: Record<Category, string>;
  modes: Record<ArrangementId, string>;
  pathTitle: string;
  pathNote: string;
  pathText: Record<ArrangementId, string>;
  pathOn: string;
  pathOff: string;
  pathNone: string;
  purpose: string;
  outcomes: string;
  mode: string;
  duration: string;
  estimated: string;
  cost: string;
  costUnknown: string;
  costInvented: string;
  evidence: string;
  contact: string;
  phone: string;
  email: string;
  website: string;
  websiteNote: string;
  checked: string;
  noContact: string;
  copyEmail: string;
  copyEnquiry: string;
  copied: string;
  copyFailed: string;
  showEnquiry: string;
  nothingSent: string;
  learning: string;
  before: string;
  beforeText: string;
  during: string;
  duringText: Record<ArrangementId, string>;
  after: string;
  afterText: string;
  notPartner: string;
  rules: string;
  enquiry: { greeting: string; who: string; whoGeneral: string; work: Record<Need, string>; ask: Partial<Record<Category, string>>; askGeneral: string; check: string; end: string };
};

export const CONNECT_TEXT: Record<Lang, Words> = {
  ms: {
    title: "Dapatkan Khidmat Pakar",
    intro: "Pilih apa yang murid anda siasat. Lihat siapa yang boleh membantu, apa yang boleh dibuat bersama dan cara bertanya.",
    needTitle: "Apa yang murid anda siasat?",
    needs: { cooling: "Haba dan bangunan yang lebih sejuk", energy: "Penggunaan tenaga di sekolah", water: "Kualiti air" },
    fromClass: "Dipilih daripada topik kelas anda. Anda boleh menukarnya.",
    pickNeed: "Pilih satu topik untuk melihat padanan.",
    matches: "Padanan untuk topik ini",
    real: "Organisasi sebenar. Bukan rakan kongsi.",
    invented: "Rekaan untuk demonstrasi",
    together: "Apa yang boleh kita buat bersama?",
    pickOrganisation: "Pilih satu organisasi untuk melihat peluangnya.",
    provenance: { published: "Diterbitkan oleh organisasi", proposed: "Cadangan kami, bukan program yang diterbitkan", invented: "Contoh rekaan" },
    categories: { expert: "Jemput pakar ke bilik darjah", visit: "Lawat bangunan atau tapak", workshop: "Bengkel STEM praktikal", mentor: "Bimbingan projek murid", challenge: "Cabaran STEM dunia sebenar", equipment: "Akses alat dan makmal", online: "Sesi pakar dalam talian", training: "Pembangunan profesional guru", citizenScience: "Sains warga", livingLab: "Makmal hidup kelestarian sekolah" },
    pathTitle: "Bagaimana anda mahu bekerjasama?",
    pathNote: "Pilih satu cara, atau biarkan semua. Fikirkan tujuan pembelajaran, akses murid dan keadaan sekolah. Projek tidak memerlukan lawatan dan sesi di sekolah sekali gus.",
    pathText: { expertToSchool: "Pakar menyoal reka bentuk dan data murid di dalam kelas.", schoolToExpert: "Murid melihat ciri bangunan yang sebenar. Ikut peraturan lawatan sekolah anda.", remote: "Perbualan melalui telefon atau dalam talian, tanpa perjalanan." },
    pathOn: "Dipilih. Tekan untuk lihat semua.",
    pathOff: "Lihat peluang ini",
    pathNone: "Tiada padanan untuk cara ini bagi topik ini. Cuba cara lain.",
    modes: { schoolToExpert: "Lawatan pendidikan", expertToSchool: "Pakar datang ke sekolah", remote: "Kolaborasi maya" },
    purpose: "Tujuan",
    outcomes: "Murid dapat",
    mode: "Cara",
    duration: "Tempoh",
    estimated: "anggaran",
    cost: "Kos dan kekosongan",
    costUnknown: "Tidak dinyatakan. Tanya organisasi.",
    costInvented: "Tidak berkenaan: contoh rekaan",
    evidence: "Kompetensi kelestarian yang mungkin dilihat",
    contact: "Hubungan rasmi",
    phone: "Telefon",
    email: "E-mel",
    website: "Buka laman rasmi",
    websiteNote: "Perlu internet",
    checked: "Disemak di laman rasmi pada {date}.",
    noContact: "Organisasi ini rekaan, jadi ia tiada maklumat hubungan.",
    copyEmail: "Salin e-mel",
    copyEnquiry: "Salin pertanyaan sedia guna",
    copied: "Disalin. Tiada apa-apa dihantar.",
    copyFailed: "Salinan automatik tidak dibenarkan di sini. Pilih teks di bawah dan salin sendiri.",
    showEnquiry: "Baca pertanyaan",
    nothingSent: "GreenSTEM tidak menghantar mesej, menelefon atau membuat tempahan. Anda yang menghubungi, mengikut peraturan sekolah.",
    learning: "Kaitkan dengan pembelajaran",
    before: "Sebelum",
    beforeText: "Murid menyiapkan ujian sendiri dan menulis satu soalan yang data mereka belum jawab.",
    during: "Semasa",
    duringText: {
      schoolToExpert: "Murid mencari pilihan reka bentuk yang sama pada tempat sebenar dan mencatat bukti.",
      expertToSchool: "Murid membentangkan data. Pakar bertanya dan tidak memberi jawapan akhir.",
      remote: "Murid berkongsi graf dan bertanya. Guru mengawal sesi.",
    },
    after: "Selepas",
    afterText: "Murid menambah baik reka bentuk dan menerangkan sebabnya. Guru boleh menggunakannya sebagai evidens PBD.",
    notPartner: "Tiada organisasi di sini yang telah bersetuju menjadi rakan kongsi. Tiada siapa telah dihubungi.",
    rules: "Perlindungan, kebenaran dan butiran penuh",
    enquiry: {
      greeting: "Assalamualaikum dan salam sejahtera,",
      who: "Kami mengajar Sains Tingkatan {form}.",
      whoGeneral: "Kami mengajar Sains sekolah menengah.",
      work: {
        cooling: "Murid kami sedang menguji cara mengekalkan bilik darjah yang lebih sejuk tanpa menambah penggunaan elektrik.",
        energy: "Murid kami sedang menyiasat cara sekolah menggunakan tenaga.",
        water: "Murid kami sedang membandingkan kualiti beberapa sampel air.",
      },
      ask: {
        visit: "Bolehkah satu kelas melawat dan melihat ciri yang berkaitan dengan siasatan ini?",
        expert: "Bolehkah seorang pakar bertemu kelas kami, di sekolah atau dalam talian, untuk menyoal reka bentuk dan data murid?",
        online: "Bolehkah seorang pakar menjawab soalan murid dalam satu sesi dalam talian yang pendek?",
        mentor: "Bolehkah seorang penyelidik memberi maklum balas bertulis kepada reka bentuk murid?",
        livingLab: "Bolehkah pihak tuan/puan berkongsi kaedah yang sesuai untuk sekolah menyiasat penggunaan tenaganya sendiri?",
      },
      askGeneral: "Bolehkah kita berbincang tentang aktiviti yang sesuai untuk murid?",
      check: "Mohon maklumkan sama ada ini boleh dibuat, serta kos, saiz kumpulan, tarikh dan syarat keselamatan.",
      end: "Terima kasih.",
    },
  },
  en: {
    title: "Access Expertise",
    intro: "Choose what your students are investigating. See who can help, what you could do together and how to ask.",
    needTitle: "What are your students investigating?",
    needs: { cooling: "Heat and cooler buildings", energy: "How the school uses energy", water: "Water quality" },
    fromClass: "Chosen from your class topic. You can change it.",
    pickNeed: "Choose a topic to see matches.",
    matches: "Matches for this topic",
    real: "Real organisation. Not a partner.",
    invented: "Invented for this demonstration",
    together: "What can we do together?",
    pickOrganisation: "Choose an organisation to see what you could do.",
    provenance: { published: "Published by the organisation", proposed: "Our proposal, not a published programme", invented: "Invented example" },
    categories: { expert: "Invite an expert to the classroom", visit: "Visit a building or site", workshop: "Hands-on STEM workshop", mentor: "Mentoring for student projects", challenge: "Real-world STEM challenge", equipment: "Equipment and laboratory access", online: "Online expert session", training: "Teacher professional development", citizenScience: "Citizen science", livingLab: "School sustainability living lab" },
    pathTitle: "How do you want to work together?",
    pathNote: "Choose one way, or leave them all open. Think about the learning goal, access for every student and your school. A project does not need both a visit and a session at school.",
    pathText: { expertToSchool: "The expert questions the students' designs and data in class.", schoolToExpert: "Students see the features of a real building. Follow your school's rules for visits.", remote: "A conversation by phone or online, with no travel." },
    pathOn: "Chosen. Press to see all.",
    pathOff: "See these opportunities",
    pathNone: "No match for this way on this topic. Try another way.",
    modes: { schoolToExpert: "Educational visit", expertToSchool: "An expert comes to school", remote: "Virtual collaboration" },
    purpose: "Purpose",
    outcomes: "Students can",
    mode: "How",
    duration: "Duration",
    estimated: "estimate",
    cost: "Cost and availability",
    costUnknown: "Not stated. Ask the organisation.",
    costInvented: "Not applicable: invented example",
    evidence: "Sustainability competency you may see",
    contact: "Official contact",
    phone: "Telephone",
    email: "Email",
    website: "Open official website",
    websiteNote: "Needs internet",
    checked: "Checked on the official website on {date}.",
    noContact: "This organisation is invented, so it has no contact details.",
    copyEmail: "Copy email",
    copyEnquiry: "Copy a ready-made enquiry",
    copied: "Copied. Nothing was sent.",
    copyFailed: "Automatic copying is not allowed here. Select the text below and copy it yourself.",
    showEnquiry: "Read the enquiry",
    nothingSent: "GreenSTEM sends no message, makes no call and books nothing. You make contact, under your school's rules.",
    learning: "Connect it to learning",
    before: "Before",
    beforeText: "Students finish their own test and write one question that their data has not answered.",
    during: "During",
    duringText: {
      schoolToExpert: "Students look for the same design choices in a real place and record evidence.",
      expertToSchool: "Students present their data. The expert asks questions and gives no final answer.",
      remote: "Students share graphs and ask questions. The teacher runs the session.",
    },
    after: "After",
    afterText: "Students improve their design and explain why. The teacher can use this as PBD evidence.",
    notPartner: "No organisation here has agreed to be a partner. Nobody has been contacted.",
    rules: "Safeguarding, permission and full details",
    enquiry: {
      greeting: "Good day,",
      who: "We teach Form {form} Science.",
      whoGeneral: "We teach secondary school Science.",
      work: {
        cooling: "Our students are testing ways to keep a classroom cooler without using more electricity.",
        energy: "Our students are investigating how their school uses energy.",
        water: "Our students are comparing the quality of several water samples.",
      },
      ask: {
        visit: "Could one class visit and see the features that relate to this investigation?",
        expert: "Could an expert meet the class, at school or online, to question the students' designs and data?",
        online: "Could an expert answer the students' questions in one short online session?",
        mentor: "Could a researcher give written feedback on the students' designs?",
        livingLab: "Could you share a method that suits a school investigating its own energy use?",
      },
      askGeneral: "Could we discuss an activity that would suit the students?",
      check: "Please tell us whether this is possible, and about any cost, group size, dates and safety requirements.",
      end: "Thank you.",
    },
  },
};
