// The API stores lists such as skills as one text: "Java, SQL, NestJS".

export function splitTags(text: string | null | undefined): string[] {
  return addTags([], text ?? '');
}

/** Adds the comma-separated parts of `text`, without blanks or repeats ("java" repeats "Java"). */
export function addTags(tags: string[], text: string): string[] {
  const result = [...tags];
  const seen = new Set(tags.map((tag) => tag.toLowerCase()));
  for (const part of text.split(',')) {
    const tag = part.trim().replace(/\s+/g, ' ');
    if (!tag || seen.has(tag.toLowerCase())) continue;
    seen.add(tag.toLowerCase());
    result.push(tag);
  }
  return result;
}
