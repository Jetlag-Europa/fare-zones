/** An ellipsoid by its axes, in meters. */
type Ellipsoid = readonly [a: number, b: number];
const AIRY: Ellipsoid = [6377563.396, 6356256.909];
const WGS84: Ellipsoid = [6378137, 6356752.3141];

/** Of the National Grid: scale, true origin in radians, and its coordinates. */
const [F0, LAT0, LNG0, N0, E0] = [0.9996012717, (49 * Math.PI) / 180, -Math.PI / 90, -1e5, 4e5];
const SECOND = Math.PI / 648_000;

/**
 * Longitude and latitude of a place on the British National Grid, right to about 5 m. The formulas
 * and numbers are those of Ordnance Survey's "A guide to coordinate systems in Great Britain".
 */
export function fromGrid(easting: number, northing: number): { lng: number; lat: number } {
  const [a, b] = AIRY;
  const e2 = 1 - (b * b) / (a * a);
  const n = (a - b) / (a + b);
  const arc = (lat: number) => {
    const [less, more] = [lat - LAT0, lat + LAT0];
    return (
      b *
      F0 *
      ((1 + n + (5 / 4) * n ** 2 + (5 / 4) * n ** 3) * less -
        (3 * n + 3 * n ** 2 + (21 / 8) * n ** 3) * Math.sin(less) * Math.cos(more) +
        ((15 / 8) * n ** 2 + (15 / 8) * n ** 3) * Math.sin(2 * less) * Math.cos(2 * more) -
        (35 / 24) * n ** 3 * Math.sin(3 * less) * Math.cos(3 * more))
    );
  };
  let foot = LAT0;
  for (let i = 0; i < 10; i++) foot += (northing - N0 - arc(foot)) / (a * F0);

  const [sin, cos, tan] = [Math.sin(foot), Math.cos(foot), Math.tan(foot)];
  const nu = (a * F0) / Math.sqrt(1 - e2 * sin ** 2);
  const rho = (a * F0 * (1 - e2)) / (1 - e2 * sin ** 2) ** 1.5;
  const eta2 = nu / rho - 1;
  const x = easting - E0;
  const lat =
    foot -
    (tan / (2 * rho * nu)) * x ** 2 +
    (tan / (24 * rho * nu ** 3)) * (5 + 3 * tan ** 2 + eta2 - 9 * tan ** 2 * eta2) * x ** 4;
  const lng =
    LNG0 +
    x / (cos * nu) -
    (x ** 3 / (6 * cos * nu ** 3)) * (nu / rho + 2 * tan ** 2) +
    (x ** 5 / (120 * cos * nu ** 5)) * (5 + 28 * tan ** 2 + 24 * tan ** 4);
  return toWgs84(lng, lat);
}

/** From the old ellipsoid to that of GPS, through coordinates around the center of the Earth. */
function toWgs84(lng: number, lat: number): { lng: number; lat: number } {
  const radius = ([a, b]: Ellipsoid, lat: number) =>
    a / Math.sqrt(1 - (1 - (b * b) / (a * a)) * Math.sin(lat) ** 2);
  const nu = radius(AIRY, lat);
  const x = nu * Math.cos(lat) * Math.cos(lng);
  const y = nu * Math.cos(lat) * Math.sin(lng);
  const z = nu * (AIRY[1] / AIRY[0]) ** 2 * Math.sin(lat);
  const scale = 1 - 20.4894e-6;
  const [rx, ry, rz] = [0.1502 * SECOND, 0.247 * SECOND, 0.8421 * SECOND];
  const X = 446.448 + scale * x - rz * y + ry * z;
  const Y = -125.157 + rz * x + scale * y - rx * z;
  const Z = 542.06 - ry * x + rx * y + scale * z;
  const e2 = 1 - (WGS84[1] / WGS84[0]) ** 2;
  const flat = Math.hypot(X, Y);
  let now = Math.atan2(Z, flat * (1 - e2));
  for (let i = 0; i < 6; i++) {
    now = Math.atan2(Z + e2 * radius(WGS84, now) * Math.sin(now), flat);
  }
  return { lng: (Math.atan2(Y, X) * 180) / Math.PI, lat: (now * 180) / Math.PI };
}
