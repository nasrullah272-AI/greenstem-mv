import { getProvider } from "@/lib/ai/provider";
import { handleRegenerate } from "@/lib/regenerate";

// Each request is one teacher's lesson: never cached.
export const dynamic = "force-dynamic";

// Seconds the function may run. Above config.aiTotalSeconds, so a slow AI ends in a clear 504, not a platform kill.
export const maxDuration = 120;

export function POST(request: Request): Promise<Response> {
  return handleRegenerate(request, getProvider());
}
