import type { Source } from "../types.ts";
import { sofia } from "./southeasternEurope/bulgaria.ts";
import { zagreb } from "./southeasternEurope/croatia.ts";
import { hungary } from "./southeasternEurope/hungary.ts";
import { romania } from "./southeasternEurope/romania.ts";
import { belgrade } from "./southeasternEurope/serbia.ts";

/** More of this region is in `manual/`. */
export const southeasternEurope: readonly Source[] = [
  ...[hungary, zagreb, belgrade, sofia, ...romania],
];
