/** Names with commas between them, each once: a junction is on several lines. */
export const names = (text: string): readonly string[] => [
  ...new Set(text.trim().replace(/\s+/g, " ").split(", ")),
];
