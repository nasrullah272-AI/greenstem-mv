import { describe, expect, it } from "vitest";
import { friendlyError } from "../lib/client-errors";
import { messageFor } from "../lib/errors";

describe("friendly messages for failed requests (F11)", () => {
  it("uses our own message and reference code when the server sent one", () => {
    const body = { error: { kind: "bad_input", message: messageFor("bad_input"), reference: "GS-ABCDEFGH" } };
    expect(friendlyError(400, body, "ms")).toEqual({ message: messageFor("bad_input").ms, reference: "GS-ABCDEFGH" });
  });

  it("explains a rate limit from the firewall, which is not our JSON (T07)", () => {
    expect(friendlyError(429, "<html>Too Many Requests</html>", "ms").message).toBe(messageFor("rate_limited").ms);
    expect(friendlyError(429, null, "en").message).toBe(messageFor("rate_limited").en);
  });

  it("never says 'no connection' for a server answer", () => {
    expect(friendlyError(504, null, "ms").message).toBe(messageFor("provider_timeout").ms);
    expect(friendlyError(503, null, "ms").message).toBe(messageFor("provider_failed").ms);
    expect(friendlyError(500, null, "ms").message).toBe(messageFor("internal").ms);
  });
});
