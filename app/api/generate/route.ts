import { getProvider } from "@/lib/ai/provider";
import { handleGenerate } from "@/lib/generate";

// Lesson drafts are never cached: each request is a teacher's own choices.
export const dynamic = "force-dynamic";

// Seconds the function may run. Above config.aiTimeoutSeconds, so a slow AI ends in a clear 504, not a platform kill.
export const maxDuration = 120;

export function POST(request: Request): Promise<Response> {
  return handleGenerate(request, getProvider());
}
