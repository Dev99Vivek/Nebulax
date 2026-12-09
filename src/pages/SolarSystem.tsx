import { ExternalLink } from "lucide-react";

const NASA_EYES_URL = "https://eyes.nasa.gov/apps/solar-system/#/home";

export default function SolarSystem() {
  return (
    <main className="fixed inset-0 z-[100] bg-black">
      <iframe
        title="NASA Eyes on the Solar System"
        src={NASA_EYES_URL}
        className="h-full w-full border-0 bg-black"
        allow="fullscreen; accelerometer; autoplay; gyroscope; xr-spatial-tracking"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />

      <a
        href={NASA_EYES_URL}
        target="_blank"
        rel="noreferrer"
        className="absolute bottom-4 right-4 z-[101] inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/75 px-4 py-2 text-xs font-semibold tracking-wide text-white/90 shadow-lg backdrop-blur transition hover:border-cyan-300/60 hover:text-cyan-200"
      >
        Open NASA Eyes separately
        <ExternalLink size={14} />
      </a>
    </main>
  );
}
