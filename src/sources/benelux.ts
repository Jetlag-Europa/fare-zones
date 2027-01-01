import type { Source } from "../types.ts";
import { deLijn, sncb, tec } from "./benelux/belgium.ts";
import { euregio } from "./benelux/euregio.ts";
import { netherlands } from "./benelux/netherlands.ts";

export const benelux: readonly Source[] = [netherlands, sncb, deLijn, tec, euregio];
