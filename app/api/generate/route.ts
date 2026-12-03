import { getProvider } from "@/lib/ai/provider";
import { handleGenerate } from "@/lib/generate";

// Lesson drafts are never cached: each request is a teacher's own choices.
export const dynamic = "force-dynamic";

export function POST(request: Request): Promise<Response> {
  return handleGenerate(request, getProvider());
}
