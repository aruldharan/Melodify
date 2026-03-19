import { usePlayer } from "@/context/PlayerContext";
import { getLyricsForSong } from "@/data/lyricsData";
import { formatDuration } from "@/data/mockData";
import { motion, AnimatePresence } from "framer-motion";
import { Mic2, Play, Pause, SkipForward, SkipBack, Music } from "lucide-react";
import { useEffect, useRef } from "react";

export default function LyricsPage() {
  const {
    currentSong, isPlaying, currentTime, duration,
    togglePlay, nextTrack, prevTrack, seek,
  } = usePlayer();

  const containerRef = useRef<HTMLDivElement>(null);

  const lyrics = currentSong ? getLyricsForSong(currentSong.id) : [];
  const songDuration = duration || currentSong?.duration || 0;

  const currentLyricIdx = lyrics.findIndex((l, i) => {
    const next = lyrics[i + 1];
    return currentTime >= l.time && (!next || currentTime < next.time);
  });

  // Auto-scroll to current lyric
  useEffect(() => {
    if (currentLyricIdx >= 0 && containerRef.current) {
      const el = containerRef.current.children[currentLyricIdx] as HTMLElement;
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [currentLyricIdx]);

  if (!currentSong) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="w-20 h-20 rounded-full bg-muted/30 flex items-center justify-center">
          <Music size={32} className="text-muted-foreground/40" />
        </div>
        <p className="text-muted-foreground text-lg">Play a song to see lyrics</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-200px)]">
      {/* Blurred background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <img
          src={currentSong.coverUrl}
          alt=""
          className="w-full h-full object-cover opacity-15 blur-[120px] saturate-150 scale-110"
        />
        <div className="absolute inset-0 bg-background/70" />
      </div>

      {/* Header */}
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
            <Mic2 size={18} className="text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display text-foreground">Lyrics</h1>
            <p className="text-xs text-muted-foreground">Synced with playback</p>
          </div>
        </div>

        {/* Now playing mini card */}
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-card/60 backdrop-blur-xl border border-border/30">
          <img
            src={currentSong.coverUrl}
            alt={currentSong.title}
            className="w-14 h-14 rounded-xl object-cover shadow-lg"
          />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-foreground truncate">{currentSong.title}</p>
            <p className="text-sm text-muted-foreground truncate">{currentSong.artist}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={prevTrack} className="p-2 text-muted-foreground hover:text-foreground transition-colors">
              <SkipBack size={18} />
            </button>
            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-primary flex items-center justify-center hover:scale-105 transition-transform"
            >
              {isPlaying ? <Pause size={18} className="text-primary-foreground" /> : <Play size={18} className="text-primary-foreground ml-0.5" />}
            </button>
            <button onClick={nextTrack} className="p-2 text-muted-foreground hover:text-foreground transition-colors">
              <SkipForward size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Lyrics body */}
      <div
        ref={containerRef}
        className="px-6 py-8 space-y-6 max-w-2xl mx-auto"
      >
        <AnimatePresence>
          {lyrics.map((line, i) => {
            const isActive = i === currentLyricIdx;
            const isPast = i < currentLyricIdx;

            return (
              <motion.p
                key={i}
                initial={{ opacity: 0.2 }}
                animate={{
                  opacity: isActive ? 1 : isPast ? 0.3 : 0.2,
                  scale: isActive ? 1.08 : 1,
                  y: isActive ? -2 : 0,
                }}
                transition={{ type: "spring", stiffness: 200, damping: 25 }}
                onClick={() => seek(line.time)}
                className={`text-2xl md:text-3xl font-display font-bold leading-relaxed cursor-pointer transition-colors select-none ${
                  isActive
                    ? "text-primary drop-shadow-[0_0_20px_hsl(var(--primary)/0.4)]"
                    : isPast
                    ? "text-muted-foreground/40"
                    : "text-muted-foreground/25 hover:text-muted-foreground/50"
                }`}
              >
                {line.text}
              </motion.p>
            );
          })}
        </AnimatePresence>

        {/* Spacer for bottom */}
        <div className="h-32" />
      </div>

      {/* Progress indicator at bottom */}
      <div className="sticky bottom-20 px-6 pb-4">
        <div className="flex items-center gap-3 text-xs text-muted-foreground font-mono">
          <span>{formatDuration(Math.floor(currentTime))}</span>
          <div className="flex-1 h-1 bg-muted/30 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              style={{ width: `${songDuration > 0 ? (currentTime / songDuration) * 100 : 0}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <span>{formatDuration(Math.floor(songDuration))}</span>
        </div>
      </div>
    </div>
  );
}
