import type { Source } from "../types.ts";
import { bulgaria } from "./southeasternEurope/bulgaria.ts";
import { croatia } from "./southeasternEurope/croatia.ts";
import { athens } from "./southeasternEurope/greece.ts";
import { hungary } from "./southeasternEurope/hungary.ts";
import { montenegro } from "./southeasternEurope/montenegro.ts";
import { romania } from "./southeasternEurope/romania.ts";
import { belgrade } from "./southeasternEurope/serbia.ts";
import { slovenia } from "./southeasternEurope/slovenia.ts";

export const southeasternEurope: readonly Source[] = [
  ...[hungary, slovenia, ...croatia, belgrade, montenegro, ...bulgaria, athens, ...romania],
];
