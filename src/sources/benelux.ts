import type { Source } from "../types.ts";
import { deLijn, sncb, tec } from "./benelux/belgium.ts";
import { euregio } from "./benelux/euregio.ts";
import { luxembourg } from "./benelux/luxembourg.ts";
import { netherlands } from "./benelux/netherlands.ts";

export const benelux: readonly Source[] = [netherlands, sncb, deLijn, tec, luxembourg, euregio];
