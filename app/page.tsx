import Link from "next/link";

// Wording from mockups/home.html (Round 1), with the owner's revisions of 3 Dec 2026:
// heading reworded positively; button reads "Cipta Rancangan Pengajaran".
// BM only for now; the BM | EN switch arrives in T03.
// Rule: no unmeasured claims. Time saving is described as being tested, not proven.

const studentChain = [
  "Topik DSKP",
  "Isu tempatan",
  "Siasat dan kumpul bukti",
  "Timbang pilihan: alam sekitar, sosial, ekonomi",
  "Pertahankan keputusan dengan bukti",
];

const steps = [
  {
    label: "1 · Anda pilih",
    title: "Tingkatan, topik DSKP, masa, bahan, tahap murid",
    note: "Senarai topik dan standard pembelajaran diambil daripada rekod DSKP yang disahkan.",
  },
  {
    label: "2 · AI mendraf",
    title: "Rancangan 5E, lembaran kerja, rubrik, panduan jawapan",
    note: "Draf disemak oleh sistem: struktur, masa dan kod DSKP rasmi.",
  },
  {
    label: "3 · Anda semak & ajar",
    title: "Sahkan, ubah, cetak atau simpan sebagai PDF",
    note: "Guru sentiasa membuat keputusan akhir tentang ketepatan dan keselamatan.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <p className="font-semibold text-brand">
            GreenSTEM <span className="font-normal text-muted">· Pembina Pelajaran Sains Lestari</span>
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        <section className="grid gap-8 md:grid-cols-2 md:items-center">
          <div className="flex flex-col gap-5">
            <p className="text-sm font-medium text-brand">Sains Tingkatan 1–3 · Selari dengan DSKP</p>
            <h1 className="text-3xl font-semibold leading-tight md:text-4xl">
              Perkaya pengajaran Sains anda dengan elemen kelestarian.
            </h1>
            <p className="text-muted">
              Pilih topik DSKP yang sedia ada. GreenSTEM mendraf pelajaran 5E lengkap dengan aktiviti
              membuat keputusan berdasarkan isu sebenar. Anda menyemak, mengubah dan mencetaknya.
            </p>
            <div className="flex flex-col gap-2">
              <Link
                href="/create"
                className="w-fit rounded-lg bg-brand px-5 py-3 font-semibold text-white hover:opacity-90"
              >
                Cipta Rancangan Pengajaran
              </Link>
              <p className="text-sm text-muted">
                Tiada log masuk · Tiada data peribadi · Pelajaran tidak disimpan
              </p>
            </div>
          </div>

          <aside className="rounded-2xl border border-line bg-paper p-5" aria-labelledby="chain-heading">
            <h2 id="chain-heading" className="mb-3 font-semibold">
              Apa yang murid lakukan
            </h2>
            <ol className="flex flex-col gap-2">
              {studentChain.map((item, i) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-sm text-white">
                    {i + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-muted">
              <strong className="text-ink">Contoh: Kenapa satu kelas lebih panas?</strong> Murid mengukur
              suhu, membandingkan pilihan penyejukan dari segi kesan alam sekitar, kos dan keadilan, lalu
              mewajarkan cadangan mereka.
            </p>
          </aside>
        </section>

        <section className="mt-12" aria-labelledby="steps-heading">
          <h2 id="steps-heading" className="mb-4 text-xl font-semibold">
            Tiga langkah
          </h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map((s) => (
              <li key={s.label} className="rounded-2xl border border-line p-5">
                <p className="text-sm font-semibold uppercase tracking-wide text-brand">{s.label}</p>
                <p className="mt-2 font-medium">{s.title}</p>
                <p className="mt-2 text-sm text-muted">{s.note}</p>
              </li>
            ))}
          </ol>
        </section>

        <ul className="mt-10 flex flex-col gap-2 text-sm text-muted md:flex-row md:gap-6">
          <li>SDG 4.7 · Pendidikan untuk Pembangunan Lestari</li>
          <li>Selari DSKP · tiada subjek atau program baharu</li>
          <li>Penjimatan masa · sedang diuji dalam rintis, belum dibuktikan</li>
        </ul>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-5xl px-6 py-4 text-sm text-muted">
          Prototaip capstone PRESTIJ CPS-SC · Pusat Pendidikan STEM, KPM · Data dalam prototaip ini ialah SAMPEL
        </div>
      </footer>
    </div>
  );
}
