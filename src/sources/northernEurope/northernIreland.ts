import { fetchFile, fetchText } from "../../fetch.ts";
import { elementsOf, textOf, unzipParts } from "../../read/netex.ts";
import { toStations } from "../../read/stations.ts";
import type { Mode, Source } from "../../types.ts";
import {
  networkOf,
  type Place,
  placesOf,
  stationsOf,
  type Table,
  ticketNetwork,
} from "./tables.ts";

const DATASETS = "https://admin.opendatani.gov.uk/api/3/action/package_show?id=";

interface Dataset {
  result: { resources: { url: string }[] };
}

/** Every stop of Translink's latest timetable: the address of its file has the day in it. */
async function stopsOf(dataset: string): Promise<Place[]> {
  const { result } = JSON.parse(await fetchText(`${DATASETS}${dataset}`)) as Dataset;
  const files = result.resources.filter(({ url }) => url.endsWith(".zip"));
  if (files.length !== 1) throw new Error(`${files.length} timetables in ${dataset}`);
  const stops: Place[] = [];
  for await (const { xml } of elementsOf(unzipParts(await fetchFile(files[0]!.url)), [
    "StopPoint",
  ])) {
    const [name, lng, lat] = ["CommonName", "Longitude", "Latitude"].map((tag) => textOf(xml, tag));
    if (name) stops.push({ name, lng: Number(lng), lat: Number(lat) });
  }
  return stops;
}

const TRAINS: readonly Mode[] = ["rail", "suburban"];

/** From the list of what each zone is valid on. A ticket for zone 3 is also one for zones 1 and 2. */
const ILINK: Table = {
  "1": `Grand Central Station, Lanyon Place, York Street, Botanic, City Hospital, Adelaide, Balmoral,
    Finaghy, Dunmurry, Derriaghy, Titanic Quarter, Sydenham, Holywood, Marino, Cultra, Whiteabbey,
    Jordanstown, Mossley West`,
  "2": `Seahill, Helen's Bay, Carnalea, Bangor West, Bangor, Greenisland, Trooperslane, Clipperstown,
    Carrickfergus, Downshire, Antrim, Lambeg, Hilden, Lisburn`,
  "3": `Whitehead, Ballycarry, Magheramorne, Glynn, Larne, Larne Harbour, Ballymena, Cullybackey, Moira,
    Lurgan, Portadown`,
  "4": "Scarva, Poyntzpass, Newry",
  NW: `Ballymoney, Coleraine, University, Dhu Varren, Portrush, Castlerock, Bellarena,
    Derry~Londonderry`,
};
/** Where its trains go in the Republic. */
const ABROAD = ["Dundalk", "Drogheda", "Connolly Rail Station"];

const trains: Source = {
  ...{ id: "translink-ni", name: "Translink" },
  url: "https://www.translink.co.uk/tickets/travel-cards/ilink",
  collect: async () => {
    const places = (await stopsOf("e41b1057-b0bd-4419-95eb-77057c8ad6b0")).map((place) => ({
      ...place,
      name: place.name.replace(/ Train Station$/, ""),
    }));
    const stops = stationsOf(ILINK, TRAINS, placesOf(places));
    const known = new Set([...stops.map(({ name }) => name), ...ABROAD]);
    const added = places.find(({ name }) => !known.has(name));
    if (added) throw new Error(`No zone for ${added.name}`);
    return [
      networkOf({ id: "ilink", name: "iLink", modes: [...TRAINS, "bus"] }, ILINK, stops),
      ticketNetwork({ id: "ni-railways", name: "NI Railways", modes: TRAINS }, stops),
    ];
  },
};

/** Glider is a bus, too. */
const buses: Source = {
  ...{ id: "translink-ni-metro", name: "Translink" },
  url: "https://www.translink.co.uk/tickets",
  collect: async () => {
    const stops = await stopsOf("6d9677cf-8d03-4851-985c-16f73f7dd5fb");
    return [
      ticketNetwork(
        { id: "belfast-metro", name: "Belfast Metro and Glider", modes: ["bus"] },
        toStations(stops.map((stop) => ({ ...stop, zones: ["1"], modes: ["bus"] as const }))),
      ),
    ];
  },
};

export const northernIreland: readonly Source[] = [trains, buses];
