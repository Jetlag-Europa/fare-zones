import type { Source } from "../types.ts";
import { austria } from "./alps/austria.ts";
import { border } from "./alps/border.ts";

export const alps: readonly Source[] = [austria, border];
