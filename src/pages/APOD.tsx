import React, { useEffect, useState } from "react";
import { fetchAPOD, APODData } from "../services/nasaApi";
import Loader from "../components/Loader";
import GlassPanel from "../components/GlassPanel";
import { formatDate } from "../utils/formatters";

export default function APOD() {
  const [data, setData] = useState<APODData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAPOD()
      .then(result => { if (active) setData(result); })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : "Unable to load today's astronomy picture."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const retry = () => {
    setLoading(true);
    setError(null);
    fetchAPOD()
      .then(setData)
      .catch(e => setError(e instanceof Error ? e.message : "Unable to load today's astronomy picture."))
      .finally(() => setLoading(false));
  };

  if (loading) return <Loader />;
  if (error) return (
    <div className="text-center py-20 px-4">
      <p className="text-destructive mb-4">Unable to load APOD: {error}</p>
      <button onClick={retry} className="px-5 py-2 rounded-full bg-primary text-primary-foreground">Try again</button>
    </div>
  );
  if (!data) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-orbitron mb-8 text-gradient-primary">Astronomy Picture of the Day</h1>
      <GlassPanel className="mb-8">
        <h2 className="text-2xl font-bold mb-2">{data.title}</h2>
        <p className="text-muted-foreground mb-6">{formatDate(data.date)}</p>
        
        {data.media_type === "image" ? (
          <img src={data.url} alt={data.title} className="w-full rounded-lg mb-6 object-cover max-h-[70vh]" />
        ) : (
          <iframe src={data.url} title={`Astronomy video: ${data.title}`} allowFullScreen loading="lazy" className="w-full aspect-video rounded-lg mb-6" />
        )}
        
        <p className="text-lg leading-relaxed">{data.explanation}</p>
        
        <div className="mt-8">
          <a href={data.hdurl || data.url} target="_blank" rel="noopener noreferrer" className="bg-primary text-primary-foreground px-6 py-2 rounded-full font-bold glow-primary inline-block">
            View Full Res
          </a>
        </div>
      </GlassPanel>
    </div>
  );
}
