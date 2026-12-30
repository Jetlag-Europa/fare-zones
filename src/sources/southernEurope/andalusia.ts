import { toNetwork, toStations } from "../../read/stations.ts";
import type { Mode, Network, Source } from "../../types.ts";
import { json } from "./files.ts";

const CTAN = "http://api.ctan.es/v1/Consorcios";

/** The transport associations of Andalusia by the numbers they have there. */
const CTAN_NETWORKS: Record<string, [id: string, name: string]> = {
  1: ["sevilla", "Sevilla"],
  2: ["cadiz", "Bahía de Cádiz"],
  3: ["granada", "Granada"],
  4: ["malaga", "Málaga"],
  5: ["gibraltar", "Campo de Gibraltar"],
  6: ["almeria", "Almería"],
  7: ["jaen", "Jaén"],
  8: ["cordoba", "Córdoba"],
  9: ["huelva", "Costa de Huelva"],
};

/** All other lines are buses, however they write that. */
const CTAN_MODES: Record<string, Mode> = {
  ...{ TREN: "rail", CERCANÍAS: "rail", "MEDIA DISTANCIA": "rail", METRO: "metro" },
  ...{ TRAMBAHÍA: "tram", BARCO: "ferry" },
};

interface CtanStop {
  idParada: string;
  nombre: string;
  idZona: string;
  latitud: string;
  longitud: string;
}

async function ctanNetwork(number: string, id: string, name: string): Promise<Network> {
  const ask = <T>(path: string) => json<T>(`${CTAN}/${number}/${path}`);
  const { paradas } = await ask<{ paradas: CtanStop[] }>("paradas");
  const { zonas } = await ask<{ zonas: { idZona: string; nombre: string }[] }>("zonas");
  const { lineas } = await ask<{ lineas: { idLinea: string; modo: string }[] }>("lineas");
  const modesOf = new Map<string, Mode[]>();
  for (const { idLinea, modo } of lineas) {
    const mode = CTAN_MODES[modo.toUpperCase()];
    if (!mode) continue;
    const own = await ask<{ paradas: CtanStop[] }>(`lineas/${idLinea}/paradas`);
    for (const { idParada } of own.paradas)
      modesOf.set(idParada, [...(modesOf.get(idParada) ?? []), mode]);
  }
  const spots = paradas
    // One isn't a stop.
    .filter(({ latitud, longitud }) => latitud && longitud)
    .map(({ idParada, nombre, idZona, latitud, longitud }) => ({
      ...{ name: nombre.replace(/ \((Tren|Metro)\)/, "").trim(), zones: [idZona] },
      ...{ lng: Number(longitud), lat: Number(latitud), modes: modesOf.get(idParada) ?? ["bus"] },
    })) satisfies Parameters<typeof toStations>[0];
  // Some have names, others are only "ZONA A".
  const zones = zonas.map(({ idZona, nombre }) => ({
    ...{ id: idZona, code: idZona },
    ...(!/^zona \w$/i.test(nombre) && { name: nombre }),
  }));
  const modes: Mode[] = ["rail", "suburban", "metro", "tram", "ferry", "bus"];
  return toNetwork({ id, name, modes, zones }, toStations(spots));
}

export const andalusia: Source = {
  id: "ctan",
  name: "Red de Consorcios de Transporte de Andalucía",
  url: "https://api.ctan.es/",
  collect: async () => {
    const networks = [];
    for (const [number, [id, name]] of Object.entries(CTAN_NETWORKS))
      networks.push(await ctanNetwork(number, id, name));
    return networks;
  },
};
