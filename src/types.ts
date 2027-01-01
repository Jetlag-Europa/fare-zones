/** West, south, east, north, in degrees. */
export type Bounds = [west: number, south: number, east: number, north: number];

/** Kinds of transport, as the Map Creator calls them. */
export const MODES = ["rail", "suburban", "metro", "tram", "ferry", "cable", "bus"] as const;
export type Mode = (typeof MODES)[number];

/** Has a `code`, a `name` or both. */
export interface Zone {
  /** Never changes nor means another area later: maps are saved with it, such as "zvv:110". */
  id: string;
  /** What is on the zone map: "110", "2B'". */
  code?: string;
  /** Where that is: "Zürich". */
  name?: string;
}

export interface Stop {
  name: string;
  lng: number;
  lat: number;
  /** Ids of its zones: several for a stop on a border, where a ticket for either is valid. */
  zones: string[];
  /** What stops there, where the source tells: the train station can be in another zone than the
   * bus stop in front of it. */
  modes?: Mode[];
}

/** Who sells tickets by zone. */
export interface Network {
  /** Never changes: maps are saved with it. */
  id: string;
  name: string;
  /** Kinds of transport that its zones hold for, also those that stops are missing of. */
  modes: readonly Mode[];
  /** In the order people know them. */
  zones: Zone[];
  stops: Stop[];
  /** It is only where a ticket is valid, in one zone. Found through the tickets, not by every map near it. */
  isTicket?: true;
}

/** What people buy to travel around with, such as a travelcard. */
export interface Ticket {
  /** Never changes nor means another ticket later: maps are saved with it, such as "ticket:ga". */
  id: string;
  /** As people know it, for those who don't live there. */
  name: string;
  /** What else it is called, to find it. */
  also?: readonly string[];
  /** Where it is listed: "Switzerland". */
  region: string;
  /** Ids of the networks it is valid in, each as a whole. */
  in: readonly [string, ...string[]];
  /** It is for all of the region, so people play in a part of where it is valid. */
  isNationwide?: true;
  /** What stations don't tell, in a few words: "Southeastern trains only". */
  note?: string;
  /** Its conditions, for passengers. */
  url: string;
}

/** Somewhere data comes from, for one network or for all of a country. */
export interface Source {
  id: string;
  /** For the credits. */
  name: string;
  url: string;
  /** The day somebody last compared it with the operator, for a list that is kept by hand. */
  checked?: string;
  collect: () => Promise<Network[]>;
}

/** What is known of a network that was collected. */
export interface Listed {
  id: string;
  name: string;
  /** The box all its stops are in. */
  bounds: Bounds;
  /** How many. */
  zones: number;
  stops: number;
  /** How many of the stops only buses have. */
  buses: number;
  /** The day it was last collected, or checked when it is kept by hand. */
  updated: string;
  isTicket?: true;
  source: Pick<Source, "id" | "name" | "url">;
}
