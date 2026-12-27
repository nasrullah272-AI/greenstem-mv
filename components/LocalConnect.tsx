"use client";

import { format, type Lang } from "@/lib/i18n";
import { MOBILISE_TEXT } from "@/lib/i18n/mobilise";
import { ARRANGEMENTS, hasLearningJourney, LEARNING, matchPartners, PARTNERS, REFERENCES, type Match } from "@/lib/mobilise";
import { chipClass } from "./fields";
import { useJourney } from "./JourneyState";
import { Badge, Card, List } from "./results/ui";

/**
 * Community expertise linked to the lesson (T17). Partners are synthetic; real organisations
 * appear only as dated references. Nothing here locates, books or contacts anyone.
 */
export default function LocalConnect({ lang, topicId }: { lang: Lang; topicId: string }) {
  const t = MOBILISE_TEXT[lang].connect;
  const { journey, setMobilise } = useJourney();
  const { arrangement, partnerId, answers, classInfo } = journey;
  const matches = matchPartners({ topicId, form: classInfo?.topicId === topicId ? classInfo.form : null, answers }, arrangement);
  const hidden = PARTNERS.filter((p) => !p.topics.includes(topicId)).length;
  const picked = PARTNERS.find((p) => p.id === partnerId && p.topics.includes(topicId));
  return (
    <section id="connect" aria-labelledby="connect-title" className="flex scroll-mt-4 flex-col gap-4 print:hidden" data-connect>
      <div>
        <h2 id="connect-title" className="text-3xl font-bold">
          {t.title}
        </h2>
        <p className="mt-1 max-w-3xl text-lg text-muted">{t.intro}</p>
        <p className="mt-1 max-w-3xl">{t.notDirectory}</p>
      </div>

      {hasLearningJourney(topicId) ? (
        <>
          <fieldset>
            <legend className="mb-2 font-semibold">{t.filter}</legend>
            <div className="flex flex-wrap gap-2">
              {[null, ...ARRANGEMENTS].map((a) => (
                <label key={a ?? "all"} className="cursor-pointer">
                  <input type="radio" name="arrangement" value={a ?? "all"} checked={arrangement === a} onChange={() => setMobilise({ arrangement: a })} className="peer sr-only" />
                  <span className={chipClass}>{a ? t.arrangements[a].name : t.all}</span>
                </label>
              ))}
            </div>
            {arrangement && <p className="mt-2 text-sm text-muted">{t.arrangements[arrangement].text}</p>}
          </fieldset>
          <ul className="grid items-start gap-4 md:grid-cols-2" data-partners>
            {matches.map((m) => (
              <PartnerCard key={m.partner.id} lang={lang} m={m} kit={Boolean(answers.investigations?.length)} chosen={m.partner.id === partnerId} onChoose={() => setMobilise({ partnerId: m.partner.id === partnerId ? null : m.partner.id })} />
            ))}
          </ul>
          <p className="text-sm text-muted">
            {t.order} {hidden > 0 && format(t.hidden, { n: hidden })}
          </p>

          <Card title={t.journeyTitle}>
            <p className="font-semibold" role="status">
              {picked ? format(t.journeyIntro, { name: `${picked.name[lang]} · ${t.arrangements[picked.arrangement].name}` }) : t.pick}
            </p>
            <ol className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3" data-learning>
              {LEARNING.map((id, i) => {
                const s = t.journey[id];
                return (
                  <li key={id} className={`rounded-lg border p-4 text-sm ${s.byArrangement ? "border-[#8fd19b] bg-brand-soft" : "border-line"}`}>
                    <p className="font-bold">
                      {i + 1}. {s.name}
                    </p>
                    <p className="mt-1">{s.text}</p>
                    {picked && s.byArrangement && <p className="mt-2 font-semibold text-leaf">{s.byArrangement[picked.arrangement]}</p>}
                  </li>
                );
              })}
            </ol>
            <p className="mt-3 rounded-lg bg-sun-soft p-3 text-sm text-sun-ink">{t.journeyRule}</p>
          </Card>
        </>
      ) : (
        <p className="rounded-lg border border-line bg-white p-5" data-no-partner>
          {t.none}
        </p>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card title={t.guardTitle}>
          <List items={t.guard} className="text-sm" />
        </Card>
        <Card title={t.costTitle}>
          <List items={t.costs} className="text-sm" />
        </Card>
      </div>

      <details className="rounded-lg border border-line bg-white" data-references>
        <summary className="min-h-12 cursor-pointer px-5 py-3 font-bold">{t.refTitle}</summary>
        <div className="border-t border-line p-5">
          <p className="mb-3 text-sm font-semibold">{t.refIntro}</p>
          <ul className="flex flex-col gap-4 text-sm">
            {REFERENCES.filter((r) => r.role === "candidate").map((r) => (
              <li key={r.name}>
                <p className="font-bold">{r.name}</p>
                <p>
                  {r.what[lang]} <strong>{r.caution[lang]}</strong>
                </p>
                <p className="break-all text-muted">
                  {t.refSource} {r.checked}:{" "}
                  <a href={r.source} target="_blank" rel="noopener noreferrer" className="underline">
                    {r.source}
                  </a>
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">{t.refOthers}</p>
        </div>
      </details>
    </section>
  );
}

function PartnerCard({ lang, m, kit, chosen, onChoose }: { lang: Lang; m: Match; kit: boolean; chosen: boolean; onChoose: () => void }) {
  const t = MOBILISE_TEXT[lang].connect;
  const p = m.partner;
  const f = t.fields;
  const facts: [string, string][] = [
    [f.theme, t.themes[p.theme]],
    [f.expertise, p.expertise[lang]],
    [f.location, p.distanceKm === null ? p.location[lang] : `${p.location[lang]}, ${format(t.distance, { km: p.distanceKm })}`],
    [f.fee, p.fee.note[lang]],
    [f.transport, p.transport[lang]],
    [f.forms, p.forms.join(", ")],
    ...(p.arrangement === "schoolToExpert" ? [[f.access, p.stepFree === null ? t.accessUnknown : p.stepFree ? t.accessYes : t.accessNo] as [string, string]] : []),
    [f.capacity, p.capacity === null ? t.noLimit : format(t.capacity, { n: p.capacity })],
    [f.verification, t.verification],
  ];
  return (
    <li className={`flex flex-col gap-3 rounded-lg border bg-white p-5 ${chosen ? "border-2 border-leaf" : "border-line"}`} data-partner={p.id} data-open={m.open}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="brand">{t.arrangements[p.arrangement].name}</Badge>
        <Badge tone="sample">{t.synthetic}</Badge>
      </div>
      <h3 className="text-lg font-bold">{p.name[lang]}</h3>
      <p className="text-sm">
        <strong>{f.relevance}:</strong> {p.relevance[lang]}
      </p>
      {kit && p.kitLink && (
        <p className="rounded-lg bg-brand-soft p-3 text-sm" data-kit-link>
          <strong>{t.kitLink}:</strong> {p.kitLink[lang]}
        </p>
      )}
      <div>
        <p className="text-sm font-bold">{m.open ? format(t.toCheck, { n: m.open }) : t.allChecked}</p>
        <ul className="mt-1 flex flex-col gap-0.5 text-sm">
          {m.checks.map((c) => (
            <li key={c.key} data-check={c.key} data-ok={c.ok} className={c.ok ? "" : "font-semibold text-[#7a4b00]"}>
              <span aria-hidden="true">{c.ok ? "✓" : "!"}</span> {t.checks[c.key][c.ok ? 0 : 1]}
            </li>
          ))}
        </ul>
      </div>
      <details className="text-sm">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-leaf underline">{t.details}</summary>
        <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs font-semibold text-muted">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </details>
      <button type="button" aria-pressed={chosen} onClick={onChoose} className={`min-h-11 w-fit rounded-lg px-4 py-2 font-bold ${chosen ? "bg-leaf text-white" : "border-[1.5px] border-brand text-brand hover:bg-brand-soft"}`}>
        {chosen ? `✓ ${t.chosen}` : t.choose}
      </button>
    </li>
  );
}
