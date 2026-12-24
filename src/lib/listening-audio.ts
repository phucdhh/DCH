import enrichment from "../../scripts/seed/tay-nguyen-lesson-enrichment.json";

const examplesByLesson: Record<string, Record<string, string>> =
  enrichment.listeningExamples;

export function exampleAudioPath(
  slug: string,
  term: string,
  example: string,
): string | null {
  const examples = examplesByLesson[slug];
  if (!examples || examples[term] !== example) return null;
  const index = Object.keys(examples).indexOf(term);
  return `lesson-audio/examples-v1/${slug}/${index + 1}.mp3`;
}
