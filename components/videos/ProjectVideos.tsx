"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Film, Volume2, VolumeX, Play, Pause, Sparkles } from "lucide-react";

export type VideoItem = {
  _id: string;
  title: string;
  category: string;
  videoUrl: string;
  isHighlightedOnHome?: boolean;
};

type ParsedVideoSource =
  | { type: "youtube"; videoId: string; embedUrl: string }
  | { type: "native"; url: string };

export function parseVideoSource(rawUrl: string): ParsedVideoSource {
  const url = (rawUrl || "").trim();
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    const videoId = ytMatch[1];
    return {
      type: "youtube",
      videoId,
      embedUrl: `https://www.youtube.com/embed/${videoId}`,
    };
  }
  return { type: "native", url };
}

/**
 * Renders the single Home-highlighted video with IntersectionObserver scroll-triggered autoplay.
 */
export function HighlightedHomeVideo({ video }: { video: VideoItem | null }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [inView, setInView] = useState(false);
  const [hasActivated, setHasActivated] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting;
        setInView(visible);
        if (visible) {
          setHasActivated(true);
        }

        const vid = videoRef.current;
        if (!vid) return;
        if (visible) {
          vid.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        } else {
          vid.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [video]);

  if (!video || !video.videoUrl) return null;

  const parsed = parseVideoSource(video.videoUrl);

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6 }}
      className="mb-14 rounded-3xl overflow-hidden bg-[#1D1F21] border border-[#DCE8CC] shadow-xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 sm:px-7 py-4 bg-[#2B2C2E] border-b border-white/10">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-white bg-[#7CB342] px-3 py-1 rounded-full">
            <Sparkles className="w-3 h-3" />
            Featured Highlight
          </span>
          {video.category && (
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#DCE8CC] bg-white/10 px-3 py-1 rounded-full">
              {video.category}
            </span>
          )}
          <h3 className="text-base sm:text-lg font-megalky text-white tracking-wide">
            {video.title}
          </h3>
        </div>

        {parsed.type === "native" && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors cursor-pointer"
              aria-label={isMuted ? "Unmute video" : "Mute video"}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#7CB342]" />}
              {isMuted ? "Unmute" : "Sound On"}
            </button>
          </div>
        )}
      </div>

      <div className={`relative w-full bg-black flex items-center justify-center ${parsed.type === "youtube" ? "aspect-video" : ""}`}>
        {parsed.type === "youtube" ? (
          hasActivated ? (
            <iframe
              src={`${parsed.embedUrl}?autoplay=${inView ? 1 : 0}&mute=1&loop=1&playlist=${parsed.videoId}&playsinline=1&rel=0`}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white/60 text-sm">
              Loading featured video...
            </div>
          )
        ) : (
          <video
            ref={videoRef}
            src={parsed.url}
            muted={isMuted}
            playsInline
            loop
            controls
            preload="metadata"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="w-full h-auto max-h-[75vh] object-contain"
          />
        )}
      </div>
    </motion.div>
  );
}

/**
 * Renders the separate Project Videos grid inside Projects sections.
 */
export function ProjectVideosGrid({
  videos,
  activeCategory = "All",
}: {
  videos: VideoItem[];
  activeCategory?: string;
}) {
  const [selectedVideoCategory, setSelectedVideoCategory] = useState("All");

  if (!videos || videos.length === 0) return null;

  const videoCategories = [
    "All",
    ...Array.from(
      videos.reduce((map, v) => {
        const raw = (v.category || "").trim();
        if (raw && !map.has(raw.toLowerCase())) {
          map.set(raw.toLowerCase(), raw);
        }
        return map;
      }, new Map<string, string>()).values()
    ),
  ];

  // Follow parent category when it matches at least one video; otherwise use video section filter
  const parentMatches =
    activeCategory !== "All" &&
    videos.some((v) => (v.category || "").trim().toLowerCase() === activeCategory.toLowerCase());

  const effectiveCategory = parentMatches ? activeCategory : selectedVideoCategory;
  const visibleVideos =
    effectiveCategory === "All"
      ? videos
      : videos.filter(
          (v) => (v.category || "").trim().toLowerCase() === effectiveCategory.toLowerCase()
        );

  return (
    <div className="mb-14 pb-14 border-b border-[#DCE8CC]" id="project-videos">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#7CB342] mb-2">
            <Film className="w-3.5 h-3.5" />
            Project Videos
          </span>
          <h3 className="text-3xl sm:text-4xl font-megalky font-normal text-[#2B2C2E]">
            Site Walkthroughs &amp; Reels
          </h3>
        </div>

        {!parentMatches && videoCategories.length > 2 && (
          <div className="flex flex-wrap gap-2">
            {videoCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedVideoCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wider transition-all duration-300 cursor-pointer ${
                  selectedVideoCategory === cat
                    ? "bg-[#7CB342] text-white shadow-sm"
                    : "bg-white text-[#58595B] border border-[#DCE8CC] hover:border-[#7CB342] hover:text-[#7CB342]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleVideos.map((video) => {
          const parsed = parseVideoSource(video.videoUrl);
          return (
            <div
              key={video._id}
              className="rounded-3xl overflow-hidden bg-white border-2 border-white shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[4/3] w-full bg-black overflow-hidden flex items-center justify-center">
                {parsed.type === "youtube" ? (
                  <iframe
                    src={`${parsed.embedUrl}?rel=0`}
                    title={video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                ) : (
                  <video
                    src={parsed.url}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              <div className="p-4 flex items-center justify-between gap-3 bg-white">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#2B2C2E] truncate">
                    {video.title}
                  </p>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#7CB342] mt-1">
                    {video.category || "Project"}
                  </span>
                </div>
                {video.isHighlightedOnHome && (
                  <span className="shrink-0 text-[9px] font-bold uppercase tracking-wider bg-[#DCE8CC] text-[#546622] px-2.5 py-1 rounded-full">
                    Home Highlight
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
