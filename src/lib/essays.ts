import type { CollectionEntry } from "astro:content";

export type EssayEntry = CollectionEntry<"essays">;
export type EssayData = EssayEntry["data"];
export type PublishedEssayData = Extract<EssayData, { published: true }>;
export type PublishedEssayEntry = Omit<EssayEntry, "data"> & {
  data: PublishedEssayData;
};

// Hide archived posts from both the index and generated article routes.
const hiddenEssayIds = new Set([
  "artist",
  "building-my-new-website",
  "death",
  "forever-broken",
  "fs-cli-is-the-future",
  "fundraising-after-yc",
  "future-of-char",
  "lessons-from-shipping",
  "moats-suck",
  "neoathens",
  "openbird",
  "oss-is-future",
  "personal-terminal",
  "philo",
  "post-yc-slump",
  "saaspocalypse",
  "sound-like-me",
  "start-from-sf",
  "the-onlyfans-test",
  "tombstone",
  "trinity",
  "wedge-of-char",
  "what-is-memory",
]);

export function isPublishedEssay(
  essay: EssayEntry,
): essay is PublishedEssayEntry {
  return essay.data.published && !hiddenEssayIds.has(essay.id);
}
