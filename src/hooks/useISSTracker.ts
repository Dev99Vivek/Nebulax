import { useState, useEffect, useCallback } from "react";
import { fetchISSPosition, fetchAstronauts } from "../services/issApi";
import type { ISSPosition, Astronaut } from "../services/issApi";

const POLL_INTERVAL_MS = 5_000;

export function useISSTracker() {
  const [position, setPosition] = useState<ISSPosition | null>(null);
  const [astronauts, setAstronauts] = useState<Astronaut[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  const refreshPosition = useCallback(async (signal?: AbortSignal) => {
    const nextPosition = await fetchISSPosition(signal);
    if (!signal?.aborted) {
      setPosition(nextPosition);
      setLastUpdated(Date.now());
      setError(null);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const loadCrew = async () => {
      try {
        const crew = await fetchAstronauts(controller.signal);
        if (mounted) setAstronauts(crew);
      } catch (crewError) {
        if (mounted && !controller.signal.aborted) {
          console.warn("Astronaut directory unavailable; live ISS tracking remains active.", crewError);
        }
      }
    };

    const poll = async () => {
      try {
        await refreshPosition(controller.signal);
      } catch (positionError) {
        if (mounted && !controller.signal.aborted) {
          setError(positionError instanceof Error ? positionError.message : "Unable to load ISS position.");
        }
      } finally {
        if (mounted && !controller.signal.aborted) setIsLoading(false);
      }
      if (mounted && !controller.signal.aborted) {
        timer = setTimeout(poll, POLL_INTERVAL_MS);
      }
    };

    void loadCrew();
    void poll();

    return () => {
      mounted = false;
      controller.abort();
      if (timer) clearTimeout(timer);
    };
  }, [refreshPosition]);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      await refreshPosition();
    } catch (refreshError) {
      setError(refreshError instanceof Error ? refreshError.message : "Unable to refresh ISS position.");
    }
  }, [refreshPosition]);

  return { position, astronauts, isLoading, error, lastUpdated, refresh };
}
