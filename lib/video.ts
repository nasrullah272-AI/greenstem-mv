/**
 * Related videos as YouTube search links (SPEC 5.2). The app builds the link
 * from a search term; nothing here ever accepts or produces a video URL.
 */
export const YOUTUBE_SEARCH = "https://www.youtube.com/results?search_query=";

export function youtubeSearchUrl(term: string): string {
  return YOUTUBE_SEARCH + encodeURIComponent(term.trim());
}
