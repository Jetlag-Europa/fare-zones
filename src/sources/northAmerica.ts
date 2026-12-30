import type { Source } from "../types.ts";
import { feedSource } from "./feeds.ts";

/** Metra, whose trains share Chicago with the L at one price. */
const chicago = feedSource({
  ...{ id: "metra", name: "Metra", modes: ["rail"] },
  site: "https://metra.com/fares",
  url: "https://schedules.metrarail.com/gtfs/schedule.zip",
  zones: ["1", "2", "3", "4"].map((id) => ({ id, code: id })),
  zonesOf: ({ zone }) => [zone],
});

export const northAmerica: readonly Source[] = [chicago];
