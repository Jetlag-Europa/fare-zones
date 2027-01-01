import type { Source } from "../types.ts";
import { andalusia } from "./southernEurope/andalusia.ts";
import { cercanias } from "./southernEurope/cercanias.ts";
import { paris, lyon } from "./southernEurope/france.ts";
import { frenchCities } from "./southernEurope/frenchCities.ts";
import { corsica, frenchRegions } from "./southernEurope/frenchTrains.ts";
import { milan, turin, bologna, rome } from "./southernEurope/italy.ts";
import { porto, lisbon } from "./southernEurope/portugal.ts";
import { madrid, barcelona, valencia, alicante, bizkaia } from "./southernEurope/spain.ts";

export const southernEurope: readonly Source[] = [
  ...[madrid, barcelona, valencia, alicante, bizkaia, andalusia, cercanias],
  ...[paris, lyon, porto, lisbon, milan, turin, bologna, rome],
  ...[...frenchRegions, corsica, ...frenchCities],
];
