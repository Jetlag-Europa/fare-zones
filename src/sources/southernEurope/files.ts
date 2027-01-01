import { fetchText } from "../../fetch.ts";

export const json = async <T>(url: string): Promise<T> => JSON.parse(await fetchText(url)) as T;

/** Copies of feeds that others only give to those with a key, or who say who they are. */
export const copyOf = (id: number): string =>
  `https://files.mobilitydatabase.org/mdb-${id}/latest.zip`;
