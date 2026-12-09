export interface APODData {
  date: string;
  explanation: string;
  hdurl?: string;
  media_type: string;
  service_version: string;
  title: string;
  url: string;
}

export interface AsteroidData {
  id: string;
  name: string;
  estimated_diameter: {
    kilometers: {
      estimated_diameter_min: number;
      estimated_diameter_max: number;
    };
  };
  is_potentially_hazardous_asteroid: boolean;
  close_approach_data: {
    close_approach_date: string;
    relative_velocity: { kilometers_per_hour: string };
    miss_distance: { kilometers: string };
  }[];
}

const BASE_URL = "https://api.nasa.gov";
const NASA_API_KEY = import.meta.env.VITE_NASA_API_KEY?.trim() || "DEMO_KEY";
const REQUEST_TIMEOUT_MS = 15_000;

async function nasaRequest<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${BASE_URL}${endpoint}`);
  url.search = new URLSearchParams({ api_key: NASA_API_KEY, ...params }).toString();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url.toString(), {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      const detail = await response.json().catch(() => null);
      const message = detail?.error?.message || detail?.msg || `NASA API request failed (${response.status})`;
      if (response.status === 429) {
        throw new Error("NASA API rate limit reached. Add your own VITE_NASA_API_KEY in the deployment environment.");
      }
      throw new Error(message);
    }
    return await response.json() as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("NASA API request timed out. Please try again.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export function fetchAPOD(date?: string): Promise<APODData> {
  return nasaRequest<APODData>("/planetary/apod", date ? { date } : {});
}

export function fetchAPODRange(startDate: string, endDate: string): Promise<APODData[]> {
  return nasaRequest<APODData[]>("/planetary/apod", { start_date: startDate, end_date: endDate });
}

export async function fetchAsteroids(startDate: string, endDate: string): Promise<AsteroidData[]> {
  const data = await nasaRequest<{ near_earth_objects: Record<string, AsteroidData[]> }>(
    "/neo/rest/v1/feed",
    { start_date: startDate, end_date: endDate },
  );
  return Object.values(data.near_earth_objects).flat();
}
