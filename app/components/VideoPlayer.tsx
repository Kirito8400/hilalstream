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
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
      {/* Back button */}
      <button
        onClick={onClose}
        className="absolute top-8 left-8 text-white z-50 hover:text-amber-500 transition-colors p-2 bg-black/50 rounded-full"
      >
        <X size={32} />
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
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-black animate-pulse flex items-center justify-center">
              <span className="text-slate-600 text-6xl font-bold opacity-20 tracking-widest uppercase text-center px-4">
                {title}
              </span>
            </div>
          )}

          {!isPlaying && !videoUrl && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <Play size={64} className="text-white opacity-80" fill="white" />
            </div>
          )}
        </div>

        {/* Controls Overlay (Only for Mock Player) */}
        {!videoUrl && (
          <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {/* Progress Bar */}
            <div className="w-full h-1.5 bg-gray-600 rounded-full mb-4 cursor-pointer relative group/progress">
              <div
                className="h-full bg-amber-500 rounded-full relative"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full opacity-0 group-hover/progress:opacity-100 shadow-lg"></div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="text-white hover:text-amber-500 transition"
                >
                  {isPlaying ? (
                    <Pause size={28} fill="currentColor" />
                  ) : (
                    <Play size={28} fill="currentColor" />
                  )}
                </button>
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="text-white hover:text-amber-500 transition"
                >
                  {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
                </button>
                <div className="text-white text-sm font-medium">
                  {title} <span className="text-gray-400 mx-2">•</span> S1:E1
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button className="text-white hover:text-amber-500 transition">
                  <Maximize size={24} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
