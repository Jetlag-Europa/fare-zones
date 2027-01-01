import type { Source } from "../types.ts";
import { baltics } from "./northernEurope/baltics.ts";
import { britain } from "./northernEurope/britain.ts";
import { britishCities } from "./northernEurope/britishCities.ts";
import { britishPasses } from "./northernEurope/britishPasses.ts";
import { copenhagen } from "./northernEurope/copenhagen.ts";
import { denmark } from "./northernEurope/denmark.ts";
import { finland } from "./northernEurope/finland.ts";
import { iceland } from "./northernEurope/iceland.ts";
import { dublin, irishCities, irishRail } from "./northernEurope/ireland.ts";
import { jersey } from "./northernEurope/jersey.ts";
import { londonTickets } from "./northernEurope/londonTickets.ts";
import { northernIreland } from "./northernEurope/northernIreland.ts";
import { norway, norwegianBoats } from "./northernEurope/norway.ts";

export const northernEurope: readonly Source[] = [
  ...[...finland, copenhagen, denmark, iceland, norway, norwegianBoats],
  ...[...britain, ...britishCities, ...britishPasses, ...londonTickets],
  ...[...northernIreland, jersey, dublin, irishRail, irishCities, ...baltics],
];
