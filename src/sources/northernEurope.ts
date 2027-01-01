import type { Source } from "../types.ts";
import { baltics } from "./northernEurope/baltics.ts";
import { britain } from "./northernEurope/britain.ts";
import { copenhagen } from "./northernEurope/copenhagen.ts";
import { denmark } from "./northernEurope/denmark.ts";
import { finland } from "./northernEurope/finland.ts";
import { iceland } from "./northernEurope/iceland.ts";
import { dublin } from "./northernEurope/ireland.ts";
import { norway, norwegianBoats } from "./northernEurope/norway.ts";

export const northernEurope: readonly Source[] = [
  ...[...finland, copenhagen, denmark, iceland, norway, norwegianBoats],
  ...[...britain, dublin, ...baltics],
];
