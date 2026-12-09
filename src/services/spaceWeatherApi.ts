// NOAA Space Weather Prediction Center feeds. Public endpoints; no API key required.

export interface SolarWindPlasma {
  time_tag: string;
  density: number;
  speed: number;
  temperature: number;
}

export interface KpReading {
  time_tag: string;
  kp_index: number;
  estimated_kp: number;
}

export interface XrayReading {
  time_tag: string;
  flux: number;
  energy: string;
}

export interface NOAAAlert {
  product_id: string;
  issue_datetime: string;
  message: string;
}

const REQUEST_TIMEOUT_MS = 12_000;

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const abortFromCaller = () => controller.abort();
  if (signal?.aborted) controller.abort();
  else signal?.addEventListener("abort", abortFromCaller, { once: true });

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`NOAA service unavailable (${response.status})`);
    return await response.json() as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      if (signal?.aborted) throw error;
      throw new Error("NOAA request timed out. Check your connection and retry.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abortFromCaller);
  }
}

// Solar wind plasma — 7-day history, 1-minute resolution.
export async function fetchSolarWind(signal?: AbortSignal): Promise<SolarWindPlasma[]> {
  const raw = await fetchJson<string[][]>(
    "https://services.swpc.noaa.gov/products/solar-wind/plasma-7-day.json", signal,
  );
  return raw.slice(1).map(row => ({
    time_tag: String(row[0] ?? ""),
    density: Number(row[1]),
    speed: Number(row[2]),
    temperature: Number(row[3]),
  })).filter(row => row.time_tag && Number.isFinite(row.speed) && row.speed > 0);
}

// Planetary Kp index — 1-minute estimates, approximately 24 hours.
export async function fetchKpIndex(signal?: AbortSignal): Promise<KpReading[]> {
  const raw = await fetchJson<Array<Record<string, unknown>>>(
    "https://services.swpc.noaa.gov/json/planetary_k_index_1m.json", signal,
  );
  return raw.map(row => ({
    time_tag: String(row.time_tag ?? ""),
    kp_index: Number(row.kp_index),
    estimated_kp: Number(row.estimated_kp),
  })).filter(row => row.time_tag && Number.isFinite(row.estimated_kp));
}

// GOES X-ray flux — latest 6-hour window.
export async function fetchXrayFlux(signal?: AbortSignal): Promise<XrayReading[]> {
  const raw = await fetchJson<Array<Record<string, unknown>>>(
    "https://services.swpc.noaa.gov/json/goes/primary/xrays-6-hour.json", signal,
  );
  return raw.map(row => ({
    time_tag: String(row.time_tag ?? ""),
    flux: Number(row.flux),
    energy: String(row.energy ?? ""),
  })).filter(row => row.energy === "0.1-0.8nm" && Number.isFinite(row.flux));
}

// Current NOAA alerts.
export async function fetchNOAAAlerts(signal?: AbortSignal): Promise<NOAAAlert[]> {
  const raw = await fetchJson<Array<Record<string, unknown>>>(
    "https://services.swpc.noaa.gov/products/alerts.json", signal,
  );
  return raw.map(row => ({
    product_id: String(row.product_id ?? ""),
    issue_datetime: String(row.issue_datetime ?? ""),
    message: String(row.message ?? ""),
  })).filter(alert => alert.message).slice(0, 10);
}

export function kpToStormCategory(kp: number): { label: string; color: string } {
  if (kp < 4) return { label: "Quiet", color: "#00D4FF" };
  if (kp < 5) return { label: "Unsettled", color: "#6D5DFC" };
  if (kp < 6) return { label: "G1 Minor", color: "#a0ff00" };
  if (kp < 7) return { label: "G2 Moderate", color: "#ffc107" };
  if (kp < 8) return { label: "G3 Strong", color: "#ff7043" };
  if (kp < 9) return { label: "G4 Severe", color: "#FF4D9D" };
  return { label: "G5 Extreme", color: "#ff0000" };
}

export function fluxToFlareClass(flux: number): { cls: string; color: string } {
  if (flux < 1e-7) return { cls: "A", color: "#00D4FF" };
  if (flux < 1e-6) return { cls: "B", color: "#6D5DFC" };
  if (flux < 1e-5) return { cls: "C", color: "#a0ff00" };
  if (flux < 1e-4) return { cls: "M", color: "#ffc107" };
  return { cls: "X", color: "#FF4D9D" };
}

export function alertColor(msg: string): string {
  const text = msg.toUpperCase();
  if (text.includes("ALERT")) return "#FF4D9D";
  if (text.includes("WARNING")) return "#ffc107";
  if (text.includes("WATCH")) return "#6D5DFC";
  return "#00D4FF";
}

export function parseAlertTitle(msg: string): string {
  const lines = msg.split("\n").filter(line => line.trim());
  for (const line of lines) {
    const value = line.trim();
    if (/^(ALERT:|WARNING:|WATCH:|SUMMARY:|Space Weather Message Code:)/i.test(value)) return value;
  }
  return lines[0]?.trim() ?? "Space Weather Notice";
}
