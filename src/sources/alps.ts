import type { Source } from "../types.ts";
import { austria } from "./alps/austria.ts";
import { border } from "./alps/border.ts";
import { oebbRegional } from "./alps/oebb.ts";

export const alps: readonly Source[] = [austria, oebbRegional, border];
