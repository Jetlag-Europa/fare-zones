import type { Source } from "../../types.ts";
import { feedSource } from "../feeds.ts";

/** Cards for all lines. They aren't valid on trains of the railway. */
export const sofia = feedSource({
  ...{
    id: "sofia",
    name: "София",
    modes: ["metro", "tram", "bus"],
    by: "Sofia Urban Mobility Center",
  },
  site: "https://www.sofiatraffic.bg/",
  url: "https://gtfs.sofiatraffic.bg/api/v1/static",
  zones: [{ id: "sofia", name: "Sofia" }],
  zonesOf: () => ["sofia"],
});
