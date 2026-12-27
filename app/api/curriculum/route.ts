/**
 * GET /api/curriculum?form=2&lang=ms            → topics for Form 2
 * GET /api/curriculum?form=2&topic=f2-x&lang=ms  → learning standards for that topic
 *
 * Read-only, no AI. Returns only what this deployment may show (sample data on
 * previews only; ARCHITECTURE 4, SPEC 8.3). Unknown values get a 400 with a
 * reference code. Responses are cached at the edge: lists change only on deploy.
 */
import { listTopics, standardRows, topicRows, type Form } from "@/lib/curriculum";
import { errorResponse } from "@/lib/errors";

const ROUTE = "/api/curriculum";
const CACHE = "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800";

function parseForm(value: string | null): Form | undefined {
  return value === "1" ? 1 : value === "2" ? 2 : value === "3" ? 3 : undefined;
}

export async function GET(request: Request): Promise<Response> {
  const startedAt = Date.now();
  const params = new URL(request.url).searchParams;

  const form = parseForm(params.get("form"));
  const langParam = params.get("lang") ?? "ms";
  const topicId = params.get("topic");
  if (!form || (langParam !== "ms" && langParam !== "en")) return errorResponse("bad_input", ROUTE, startedAt);
  const lang = langParam;

  const topics = listTopics(form);

  if (topicId === null) {
    return Response.json({ form, topics: topicRows(form, lang) }, { headers: { "Cache-Control": CACHE } });
  }

  if (!topics.some((t) => t.topicId === topicId)) return errorResponse("bad_input", ROUTE, startedAt);

  return Response.json({ form, topicId, standards: standardRows(form, topicId, lang) }, { headers: { "Cache-Control": CACHE } });
}
