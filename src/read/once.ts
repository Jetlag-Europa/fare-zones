/** Asks the first time, and has the same answer for everybody after that: some feeds have gigabytes. */
export function once<T>(get: () => Promise<T>): () => Promise<T> {
  let answer: Promise<T> | undefined;
  return () => (answer ??= get());
}
