import { describe, expect, it } from "vitest";
import exemplarsJson from "../data/exemplars.json";
import { lessonSchema, type Lesson } from "../lib/schema";
import { YOUTUBE_SEARCH, youtubeSearchUrl } from "../lib/video";

const lesson = (exemplarsJson as unknown as { lesson: Lesson }[])[0]!.lesson;
const withTerms = (terms: string[]) => lessonSchema.safeParse({ ...lesson, videoSearchTerms: terms }).success;

describe("related videos are YouTube searches, never links written by the AI (SPEC 5.2)", () => {
  it("builds only youtube.com search URLs, with the term safely encoded", () => {
    const url = youtubeSearchUrl("pemindahan haba & sinaran");
    expect(url.startsWith(YOUTUBE_SEARCH)).toBe(true);
    expect(url).toBe("https://www.youtube.com/results?search_query=pemindahan%20haba%20%26%20sinaran");
    for (const term of lesson.videoSearchTerms) expect(new URL(youtubeSearchUrl(term)).hostname).toBe("www.youtube.com");
  });

  it("accepts up to three plain search terms", () => {
    expect(withTerms([])).toBe(true);
    expect(withTerms(["haba", "sinaran", "perolakan"])).toBe(true);
    expect(withTerms(["a", "b", "c", "d"])).toBe(false);
  });

  it.each([
    "https://youtu.be/abc123",
    "www.youtube.com/watch?v=abc",
    "youtube.com/watch?v=abc",
    "eduweb.my video",
    "haba/sinaran",
  ])("refuses anything that looks like a link: %s", (term) => {
    expect(withTerms([term])).toBe(false);
  });
});
