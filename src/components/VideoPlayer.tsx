import { getVideoEmbedSrc } from "@/lib/utils";

interface VideoPlayerProps {
  videoUrl?: string | null;
  embedType?: string;
  poster?: string | null;
  title: string;
}

export function VideoPlayer({
  videoUrl,
  embedType = "NONE",
  poster,
  title,
}: VideoPlayerProps) {
  if (!videoUrl) return null;

  if (embedType === "YOUTUBE" || embedType === "FACEBOOK") {
    const src = getVideoEmbedSrc(videoUrl, embedType);
    if (!src) return null;

    return (
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-[var(--border)] shadow-lg">
        <iframe
          src={src}
          title={title}
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-[var(--border)] shadow-lg">
      <video
        src={videoUrl}
        poster={poster || undefined}
        controls
        preload="metadata"
        className="w-full h-full object-contain"
      />
    </div>
  );
}
