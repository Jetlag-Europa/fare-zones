/**
 * Asks the first time, and has the same answer for everybody after that: some feeds have gigabytes. Also
 * the same failure, as it was tried several times by then. With a key, it is once for each.
 */
export function once<T, Key extends string | void = void>(
  get: (key: Key) => Promise<T>,
): (key: Key) => Promise<T> {
  const answers = new Map<Key, Promise<T>>();
  return (key) => {
    const answer = answers.get(key) ?? get(key);
    answers.set(key, answer);
    return answer;
  };
}
