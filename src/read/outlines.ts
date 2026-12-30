type Point = readonly number[];
type Ring = readonly Point[];

/** An area as GeoJSON has it. */
export interface Area {
  type: "Polygon" | "MultiPolygon";
  coordinates: unknown;
}

const isInRing = (lng: number, lat: number, ring: Ring): boolean => {
  let isIn = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i]! as [number, number];
    const [bx, by] = ring[j]! as [number, number];
    if (ay > lat !== by > lat && lng < ((bx - ax) * (lat - ay)) / (by - ay) + ax) isIn = !isIn;
  }
  return isIn;
};

/** Finds the ids of all areas a point is in, for zones that are published as outlines. */
export function areaFinder(
  areas: readonly { id: string; geometry: Area }[],
): (point: { lng: number; lat: number }) => string[] {
  const polygons = areas.flatMap(({ id, geometry: { type, coordinates } }) =>
    ((type === "Polygon" ? [coordinates] : coordinates) as Ring[][]).map((rings) => {
      const [lngs, lats] = [0, 1].map((axis) => rings[0]!.map((point) => point[axis]!));
      const span = (values: number[]) =>
        values.reduce(
          ([min, max], v) => [Math.min(min!, v), Math.max(max!, v)],
          [Infinity, -Infinity],
        ) as [number, number];
      return { id, rings, x: span(lngs!), y: span(lats!) };
    }),
  );
  return ({ lng, lat }) => [
    ...new Set(
      polygons.flatMap(({ id, rings, x, y }) =>
        lng >= x[0] &&
        lng <= x[1] &&
        lat >= y[0] &&
        lat <= y[1] &&
        // In a hole it is in two rings.
        rings.filter((ring) => isInRing(lng, lat, ring)).length % 2 === 1
          ? [id]
          : [],
      ),
    ),
  ];
}
