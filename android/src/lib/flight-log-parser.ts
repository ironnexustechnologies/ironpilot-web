/**
 * DJI flight log parser — handles DJI Fly .txt, DJI Pilot 2 .csv, Airdata exports.
 * Does NOT decrypt binary .DAT files (those require DJI's own tools).
 */

export interface TelemetryPoint {
  t: number;
  lat: number;
  lng: number;
  altitude_ft: number;
  groundspeed_mph: number;
  battery_pct?: number;
  satellites?: number;
}

export interface ParsedFlight {
  format: "dji_fly_txt" | "dji_pilot_csv" | "airdata_csv" | "unknown";
  drone_model: string | null;
  drone_serial: string | null;
  started_at: string | null;
  ended_at: string | null;
  duration_seconds: number;
  max_altitude_agl_ft: number;
  max_groundspeed_mph: number;
  takeoff_lat: number | null;
  takeoff_lng: number | null;
  total_distance_ft: number;
  point_count: number;
  telemetry: TelemetryPoint[];
  warnings: string[];
}

const METERS_TO_FEET = 3.28084;
const MS_TO_MPH = 2.23694;

export async function parseFlightLogFile(file: File): Promise<ParsedFlight> {
  const text = await file.text();
  const lower = file.name.toLowerCase();

  if (lower.endsWith(".csv")) {
    if (text.includes("flightStatus") || text.includes("OSD.flyTime")) {
      return parseGeneric(text, "airdata_csv");
    }
    return parseGeneric(text, "dji_pilot_csv");
  }

  return parseGeneric(text, "dji_fly_txt");
}

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    if (!line.trim()) continue;
    const cells: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') inQuotes = !inQuotes;
      else if (ch === "," && !inQuotes) {
        cells.push(current);
        current = "";
      } else current += ch;
    }
    cells.push(current);
    rows.push(cells);
  }
  return rows;
}

function getHeaderIndex(headers: string[], names: string[]): number {
  for (const name of names) {
    const idx = headers.findIndex(
      (h) => h.trim().toLowerCase() === name.toLowerCase()
    );
    if (idx >= 0) return idx;
  }
  return -1;
}

function haversineFeet(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 20902231;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function parseGeneric(text: string, format: ParsedFlight["format"]): ParsedFlight {
  const warnings: string[] = [];
  const rows = parseCsvRows(text);
  if (rows.length < 2) return emptyFlight(format, ["Empty file."]);

  const headers = rows[0].map((h) => h.trim());
  const dataRows = rows.slice(1);

  const tIdx = getHeaderIndex(headers, [
    "time(milisecond)",
    "OSD.flyTime",
    "time",
    "timestamp",
  ]);
  const latIdx = getHeaderIndex(headers, [
    "OSD.latitude",
    "latitude",
    "lat",
    "GPS(0):Lat",
  ]);
  const lngIdx = getHeaderIndex(headers, [
    "OSD.longitude",
    "longitude",
    "lng",
    "lon",
    "GPS(0):Long",
  ]);
  const altIdx = getHeaderIndex(headers, [
    "OSD.height",
    "OSD.altitude",
    "height",
    "altitude",
    "alt",
  ]);
  const spdIdx = getHeaderIndex(headers, [
    "OSD.groundSpeed",
    "groundspeed",
    "speed",
  ]);
  const battIdx = getHeaderIndex(headers, [
    "Battery.chargeLevel",
    "battery",
    "battery%",
  ]);

  if (latIdx < 0 || lngIdx < 0) {
    return emptyFlight(format, [
      "No latitude/longitude columns found. Is this a DJI flight log?",
    ]);
  }

  const telemetry: TelemetryPoint[] = [];
  let maxAlt = 0;
  let maxSpeed = 0;
  let takeoffLat: number | null = null;
  let takeoffLng: number | null = null;
  let totalDistFt = 0;
  let prevLat: number | null = null;
  let prevLng: number | null = null;
  let startT: number | null = null;
  let endT: number | null = null;

  for (const row of dataRows) {
    const lat = parseFloat(row[latIdx]);
    const lng = parseFloat(row[lngIdx]);
    if (!isFinite(lat) || !isFinite(lng) || (lat === 0 && lng === 0)) continue;

    const tRaw = tIdx >= 0 ? parseFloat(row[tIdx]) : telemetry.length;
    const altM = altIdx >= 0 ? parseFloat(row[altIdx]) : 0;
    const spdMs = spdIdx >= 0 ? parseFloat(row[spdIdx]) : 0;
    const batt = battIdx >= 0 ? parseFloat(row[battIdx]) : undefined;

    const altFt = isFinite(altM) ? altM * METERS_TO_FEET : 0;
    const spdMph = isFinite(spdMs) ? spdMs * MS_TO_MPH : 0;

    if (takeoffLat === null) {
      takeoffLat = lat;
      takeoffLng = lng;
    }
    if (prevLat !== null && prevLng !== null) {
      totalDistFt += haversineFeet(prevLat, prevLng, lat, lng);
    }
    prevLat = lat;
    prevLng = lng;

    maxAlt = Math.max(maxAlt, altFt);
    maxSpeed = Math.max(maxSpeed, spdMph);

    const tSec = isFinite(tRaw) ? tRaw / 1000 : telemetry.length / 10;
    if (startT === null) startT = tSec;
    endT = tSec;

    telemetry.push({
      t: tSec - (startT || 0),
      lat,
      lng,
      altitude_ft: altFt,
      groundspeed_mph: spdMph,
      battery_pct: isFinite(batt as number) ? batt : undefined,
    });
  }

  if (telemetry.length === 0) {
    return emptyFlight(format, [
      "No valid GPS rows. Drone may not have gotten GPS lock.",
    ]);
  }

  const sampled = downsample(telemetry, 5000);

  if (maxAlt > 400)
    warnings.push(
      `Max altitude ${maxAlt.toFixed(0)}ft AGL exceeds 14 CFR §107.51 (400ft AGL).`
    );
  if (maxSpeed > 100)
    warnings.push(
      `Max groundspeed ${maxSpeed.toFixed(0)}mph exceeds 14 CFR §107.51 (100mph / 87kt).`
    );

  return {
    format,
    drone_model: null,
    drone_serial: null,
    started_at: null,
    ended_at: null,
    duration_seconds: endT && startT ? endT - startT : 0,
    max_altitude_agl_ft: Math.round(maxAlt * 10) / 10,
    max_groundspeed_mph: Math.round(maxSpeed * 10) / 10,
    takeoff_lat: takeoffLat,
    takeoff_lng: takeoffLng,
    total_distance_ft: Math.round(totalDistFt),
    point_count: telemetry.length,
    telemetry: sampled,
    warnings,
  };
}

function downsample<T>(points: T[], maxPoints: number): T[] {
  if (points.length <= maxPoints) return points;
  const step = Math.ceil(points.length / maxPoints);
  return points.filter((_, i) => i % step === 0);
}

function emptyFlight(
  format: ParsedFlight["format"],
  warnings: string[]
): ParsedFlight {
  return {
    format,
    drone_model: null,
    drone_serial: null,
    started_at: null,
    ended_at: null,
    duration_seconds: 0,
    max_altitude_agl_ft: 0,
    max_groundspeed_mph: 0,
    takeoff_lat: null,
    takeoff_lng: null,
    total_distance_ft: 0,
    point_count: 0,
    telemetry: [],
    warnings,
  };
}
