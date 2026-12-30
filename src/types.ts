/** West, south, east, north, in degrees. */
export type Bounds = [west: number, south: number, east: number, north: number];

/** Kinds of transport, as the Map Creator calls them. */
export type Mode = "rail" | "suburban" | "metro" | "tram" | "ferry" | "cable" | "bus";

export interface Zone {
  /** What is on the zone map: "110". */
  code: string;
  /** Where that is: "Zürich". None where people only know the number. */
  name?: string;
}

export interface Stop {
  name: string;
  lng: number;
  lat: number;
  /** Codes of its zones: several for a stop on a border, where a ticket for either is valid. */
  zones: string[];
}

/** Who sells tickets by zone. */
export interface Network {
  /** Never changes: maps are saved with ids of zones such as "zvv:110". */
  id: string;
  name: string;
  /** Kinds of transport that are in its zones; all when left out. */
  modes?: Mode[];
  zones: Zone[];
  stops: Stop[];
}

/** Somewhere data comes from, for one network or for all of a country. */
export interface Source {
  id: string;
  /** For the credits. */
  name: string;
  url: string;
  collect: () => Promise<Network[]>;
}

/** A network as `networks.json` lists it, to tell which ones to load. */
export interface Listed {
  id: string;
  name: string;
  /** The box all its stops are in. */
  bounds: Bounds;
  modes?: Mode[];
  /** How many. */
  zones: number;
  stops: number;
  /** The day it was last collected. */
  updated: string;
  source: Pick<Source, "id" | "name" | "url">;
}
