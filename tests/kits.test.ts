import { describe, expect, it } from "vitest";
import { kitForTopic } from "../lib/kits";

describe("secretariat kits (T12 demo)", () => {
  it("finds the kit for the heat topic, in both languages", () => {
    const kit = kitForTopic("f2-haba-suhu");
    expect(kit?.name.ms).toBe("Kit Haba & Suhu");
    expect(kit?.contents.en.length).toBe(kit?.contents.ms.length);
    expect(kit?.isSample).toBe(true);
  });

  it("returns null for a topic with no kit, and for inherited object keys", () => {
    expect(kitForTopic("f1-sel-organisma")).toBeNull();
    expect(kitForTopic("")).toBeNull();
    expect(kitForTopic("toString")).toBeNull();
    expect(kitForTopic("__proto__")).toBeNull();
  });
});
