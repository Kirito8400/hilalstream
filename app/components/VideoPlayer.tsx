import { useState, useEffect } from "react";
import { X, Play, Pause, Volume2, VolumeX, Maximize } from "lucide-react";

interface VideoPlayerProps {
  onClose: () => void;
  title: string;
  videoUrl?: string;
}

export default function VideoPlayer({
  onClose,
  title,
  videoUrl,
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (isPlaying) {
        setProgress((prev) => (prev >= 100 ? 0 : prev + 0.5));
      }
    }, 100);
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center font-sans tracking-tight">
      {/* Back button */}
      <button
        onClick={onClose}
        className="absolute top-[calc(env(safe-area-inset-top)+1rem)] left-4 md:left-8 text-neutral-400 z-50 hover:text-white transition-colors duration-300 p-4 md:p-3 bg-white/5 rounded-full backdrop-blur-md border border-white/10 hover:bg-white/10 outline-none active:scale-95"
      >
        <X size={24} strokeWidth={1.5} />
      </button>

      <div className="relative w-full h-full flex flex-col justify-center bg-black group">
        {/* Mock Video Screen or Iframe */}
        <div className="w-full h-full relative overflow-hidden bg-black flex items-center justify-center">
          {videoUrl ? (
            <iframe
              src={videoUrl}
              className="w-full h-full border-0 absolute inset-0"
              allowFullScreen
              allow="autoplay; fullscreen"
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-neutral-900 to-black animate-pulse flex items-center justify-center">
              <span className="text-white text-4xl md:text-6xl lg:text-8xl font-serif font-light opacity-10 tracking-tighter text-center px-8 leading-none drop-shadow-2xl">
                {title}
              </span>
            </div>
          )}

          {!isPlaying && !videoUrl && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-all duration-500">
              <div className="w-24 h-24 rounded-full border border-white/20 flex items-center justify-center bg-white/5 backdrop-blur-md">
                <Play
                  size={40}
                  className="text-white opacity-90 ml-2"
                  fill="currentColor"
                />
              </div>
            </div>
          )}
        </div>

        {/* Controls Overlay (Only for Mock Player) */}
        {!videoUrl && (
          <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 pb-[calc(env(safe-area-inset-bottom)+2rem)] bg-gradient-to-t from-black via-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            {/* Minimalist Progress Bar */}
            <div className="w-full h-1 bg-white/20 rounded-full mb-8 cursor-pointer relative group/progress transition-all duration-300 hover:h-1.5">
              <div
                className="h-full bg-gradient-to-r from-[#BF953F] to-[#B38728] rounded-full relative transition-all duration-100 ease-linear"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full opacity-0 group-hover/progress:opacity-100 shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-opacity duration-300"></div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-8">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="text-white hover:text-[#D4AF37] transition-colors duration-300 outline-none p-2 -ml-2 active:scale-95"
                >
                  {isPlaying ? (
                    <Pause size={32} fill="currentColor" />
                  ) : (
                    <Play size={32} fill="currentColor" />
                  )}
                </button>
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="text-white hover:text-[#D4AF37] transition-colors duration-300 outline-none p-2 active:scale-95"
                >
                  {isMuted ? (
                    <VolumeX size={28} strokeWidth={1.5} />
                  ) : (
                    <Volume2 size={28} strokeWidth={1.5} />
                  )}
                </button>

                <div className="flex flex-col">
                  <h3 className="text-white text-lg font-serif font-light tracking-tight leading-tight">
                    {title}
                  </h3>
                  <span className="text-[#D4AF37] text-[10px] uppercase tracking-[0.2em] font-medium">
                    Feature Presentation
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 md:gap-6">
                <button className="text-neutral-400 hover:text-white transition-colors duration-300 outline-none p-2 active:scale-95">
                  <Maximize size={28} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
