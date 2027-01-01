import type { Source } from "../types.ts";
import { britishRovers } from "./britishRovers.ts";
import { dach } from "./dach.ts";
import { london, oyster } from "./london.ts";
import { northAmerica } from "./northAmerica.ts";
import { northernEurope } from "./northernEurope.ts";
import { oceania } from "./oceania.ts";
import { southernEurope } from "./southernEurope.ts";
import { easternEurope } from "./easternEurope.ts";
import { swissPasses } from "./swissPasses.ts";
import { switzerland } from "./switzerland.ts";

/** Everything that is collected. */
export const SOURCES: readonly Source[] = [
  ...[london, oyster, ...britishRovers, switzerland, swissPasses],
  ...[...northernEurope, ...dach, ...southernEurope, ...easternEurope],
  ...[...northAmerica, ...oceania],
];
