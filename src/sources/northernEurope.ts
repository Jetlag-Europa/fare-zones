import type { Source } from "../types.ts";
import { baltics } from "./northernEurope/baltics.ts";
import { britain } from "./northernEurope/britain.ts";
import { britishPasses } from "./northernEurope/britishPasses.ts";
import { copenhagen } from "./northernEurope/copenhagen.ts";
import { finland } from "./northernEurope/finland.ts";
import { dublin } from "./northernEurope/ireland.ts";
import { norway } from "./northernEurope/norway.ts";

export const northernEurope: readonly Source[] = [
  ...[...finland, copenhagen, norway],
  ...[...britain, ...britishPasses, dublin, ...baltics],
];
