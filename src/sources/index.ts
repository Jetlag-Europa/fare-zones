import { london } from "./london.ts";
import { switzerland } from "./switzerland.ts";
import type { Source } from "../types.ts";

/** Everything that is collected. A new source is one file and one entry here. */
export const SOURCES: readonly Source[] = [london, switzerland];
