import type { Source } from "../types.ts";
import { alps } from "./alps.ts";
import { benelux } from "./benelux.ts";
import { britishRovers } from "./britishRovers.ts";
import { dach } from "./dach.ts";
import { london, oyster } from "./london.ts";
import { manual } from "./manual.ts";
import { northAmerica } from "./northAmerica.ts";
import { northernEurope } from "./northernEurope.ts";
import { oceania } from "./oceania.ts";
import { southernEurope } from "./southernEurope.ts";
import { easternEurope } from "./easternEurope.ts";
import { southeasternEurope } from "./southeasternEurope.ts";
import { swissPasses } from "./swissPasses.ts";
import { switzerland } from "./switzerland.ts";

/** Everything that is collected. */
export const SOURCES: readonly Source[] = [
  ...[london, oyster, switzerland, ...swissPasses, ...alps],
  ...[...northernEurope, ...dach, ...southernEurope, ...easternEurope],
  ...[...benelux, ...southeasternEurope],
  ...[...northAmerica, ...oceania, ...manual],
  // Last, as they come one after the other: the others don't have to wait for them.
  ...britishRovers,
];
