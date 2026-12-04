/**
 * Real-AI smoke test (TICKETS T11 step 2; SPEC 11, 12).
 *
 * Generates 8 lessons one after another (BM and English × the four themes),
 * across the available topics, and records for each: status, seconds,
 * whether all 14 parts are present, whether the DSKP code is the official one
 * for the chosen standard, whether the minutes add up, and the language.
 * Then reports the median, range, failures and share within 60 seconds.
 *
 * Costs real money once a Gemini key is set (about USD 0.10 a lesson with
 * gemini-3.5-flash). Eight requests stay well under the firewall limit (40 per
 * 10 minutes). Token counts are in the server logs, not in replies.
 *
 * Node:    node scripts/smoke.mjs https://<deployment-url> [vercel-bypass-token]
 * Browser: paste runSmoke into the console of a page on the deployment and call
 *          await runSmoke(location.origin)
 */

const THEMES = ["water", "waste", "energy", "biodiversity"];
const LANGUAGES = ["ms", "en"];
const PARTS = [
  "curriculum",
  "objectives",
  "esdSdgAlignment",
  "teachingSequence",
  "materialsPreparation",
  "decisionMaking",
  "formativeAssessment",
  "differentiation",
  "worksheet",
  "rubric",
  "teacherAnswers",
  "estimatedPreparationMinutes",
  "crossCurricularStem",
  "homeworkExtension",
];
const TARGET_SECONDS = 60;

export async function runSmoke(base, { fetchImpl = fetch, headers = {}, durationMinutes = 60 } = {}) {
  const get = (path) => fetchImpl(new URL(path, base), { headers }).then((r) => r.json());

  // Every standard the deployment offers, so the run covers several topics and forms.
  const standards = [];
  for (const form of [1, 2, 3]) {
    const { topics = [] } = await get(`/api/curriculum?form=${form}`);
    for (const t of topics) {
      const { standards: list = [] } = await get(`/api/curriculum?form=${form}&topic=${encodeURIComponent(t.topicId)}`);
      for (const s of list) standards.push({ form, topicId: t.topicId, ...s });
    }
  }
  if (standards.length === 0) throw new Error("No curriculum on this deployment (production without official data?)");

  const runs = [];
  let i = 0;
  for (const language of LANGUAGES) {
    for (const theme of THEMES) {
      const s = standards[i++ % standards.length];
      const input = {
        form: s.form,
        topicId: s.topicId,
        learningStandardId: s.id,
        durationMinutes,
        theme,
        proficiency: "mixed",
        language,
      };
      const started = Date.now();
      let status = 0;
      let body = null;
      try {
        const res = await fetchImpl(new URL("/api/generate", base), {
          method: "POST",
          headers: { "content-type": "application/json", ...headers },
          body: JSON.stringify(input),
        });
        status = res.status;
        body = await res.json().catch(() => null);
      } catch {
        status = -1; // network
      }
      const seconds = (Date.now() - started) / 1000;
      const lesson = body?.lesson;
      const minutes = lesson?.teachingSequence?.reduce((a, st) => a + st.minutes, 0);
      runs.push({
        language,
        theme,
        standard: s.learningStandardCode,
        status,
        seconds: Math.round(seconds * 10) / 10,
        reference: body?.reference ?? body?.error?.reference ?? null,
        allParts: lesson ? PARTS.every((p) => p in lesson) : false,
        officialCode: lesson ? lesson.curriculum.learningStandardCode === s.learningStandardCode : false,
        minutesAddUp: lesson ? minutes === durationMinutes : false,
        mock: Boolean(lesson?.warnings?.some((w) => w.startsWith("MOCK"))),
        title: lesson?.title ?? null,
      });
    }
  }

  const ok = runs.filter((r) => r.status === 200);
  const times = ok.map((r) => r.seconds).sort((a, b) => a - b);
  const median = times.length
    ? times.length % 2
      ? times[(times.length - 1) / 2]
      : (times[times.length / 2 - 1] + times[times.length / 2]) / 2
    : null;
  return {
    base,
    at: new Date().toISOString(),
    requests: runs.length,
    succeeded: ok.length,
    failures: runs.filter((r) => r.status !== 200).map((r) => ({ status: r.status, reference: r.reference })),
    medianSeconds: median,
    rangeSeconds: times.length ? [times[0], times[times.length - 1]] : null,
    withinTarget: `${ok.filter((r) => r.seconds <= TARGET_SECONDS).length}/${runs.length}`,
    allChecksPass: ok.every((r) => r.allParts && r.officialCode && r.minutesAddUp),
    usedMock: runs.some((r) => r.mock),
    runs,
  };
}

// Command line: node scripts/smoke.mjs <url> [vercel-protection-bypass-token]
if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("smoke.mjs")) {
  const [url, bypass] = process.argv.slice(2);
  if (!url) {
    console.error("Usage: node scripts/smoke.mjs <deployment-url> [vercel-bypass-token]");
    process.exit(2);
  }
  const headers = bypass ? { "x-vercel-protection-bypass": bypass } : {};
  runSmoke(url, { headers }).then(
    (report) => console.log(JSON.stringify(report, null, 2)),
    (err) => {
      console.error(String(err));
      process.exit(1);
    },
  );
}
