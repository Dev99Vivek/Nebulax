export interface ISSPosition {
  latitude: number;
  longitude: number;
  timestamp: number;
  altitude?: number;
  velocity?: number;
}

export interface Astronaut {
  name: string;
  craft: string;
}

const ISS_API = "https://api.wheretheiss.at/v1/satellites/25544";
const ASTRONAUTS_API = "https://ll.thespacedevs.com/2.3.0/astronauts/?in_space=true&limit=50";
const REQUEST_TIMEOUT_MS = 12_000;

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const abort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  else signal?.addEventListener("abort", abort, { once: true });
  try {
    const response = await fetch(url, { headers: { Accept: "application/json" }, signal: controller.signal });
    if (!response.ok) throw new Error(`Service unavailable (${response.status})`);
    return await response.json() as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      if (signal?.aborted) throw error;
      throw new Error("Request timed out. Check your connection and try again.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abort);
  }
}

export async function fetchISSPosition(signal?: AbortSignal): Promise<ISSPosition> {
  const data = await getJson<Record<string, unknown>>(ISS_API, signal);
  const latitude = Number(data.latitude);
  const longitude = Number(data.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error("ISS position service returned invalid coordinates");
  }
  return {
    latitude,
    longitude,
    timestamp: Number(data.timestamp) || Math.floor(Date.now() / 1000),
    altitude: Number.isFinite(Number(data.altitude)) ? Number(data.altitude) : undefined,
    velocity: Number.isFinite(Number(data.velocity)) ? Number(data.velocity) : undefined,
  };
}

export async function fetchAstronauts(signal?: AbortSignal): Promise<Astronaut[]> {
  const data = await getJson<{ results?: Array<Record<string, any>> }>(ASTRONAUTS_API, signal);
  const people = Array.isArray(data.results) ? data.results : [];
  return people.map(person => ({
    name: String(person.name || "Unknown crew member"),
    craft: String(person.spacecraft?.name || person.flights?.[0]?.spacecraft?.name || "In orbit"),
  }));
}
