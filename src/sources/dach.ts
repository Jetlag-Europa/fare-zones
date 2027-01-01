import type { Source } from "../types.ts";
import { berlin } from "./dach/berlin.ts";
import { brussels } from "./dach/brussels.ts";
import { hamburg } from "./dach/hamburg.ts";
import { planners } from "./dach/planners.ts";
import { southWest } from "./dach/southWest.ts";
import { styria } from "./dach/styria.ts";
import { schleswigHolstein } from "./germany/schleswigHolstein.ts";
import { germanPasses } from "./germany/tickets.ts";

export const dach: readonly Source[] = [
  berlin,
  hamburg,
  ...planners,
  ...southWest,
  styria,
  brussels,
  schleswigHolstein,
  ...germanPasses,
];
