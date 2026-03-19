import { usePlayer } from "@/context/PlayerContext";
import { formatDuration } from "@/data/mockData";
import {
  Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1,
  Volume2, VolumeX, Volume1, Heart, Maximize2, Loader2, Mic2, Monitor
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import FullPlayer from "./FullPlayer";
import AudioVisualizer from "./AudioVisualizer";

export default function NowPlayingBar() {
  const {
    currentSong, isPlaying, currentTime, duration, volume, isMuted,
    isShuffled, repeatMode, isFullPlayer, isBuffering, isLyricsOpen, isMiniPlayer,
    togglePlay, nextTrack, prevTrack, seek, setVolume,
    toggleMute, toggleShuffle, cycleRepeat, toggleLike,
    likedSongs, toggleFullPlayer, toggleLyrics, toggleMiniPlayer,
  } = usePlayer();

  if (!currentSong) return null;

  const songDuration = duration || currentSong.duration;
  const progress = songDuration > 0 ? (currentTime / songDuration) * 100 : 0;
  const isLiked = likedSongs.has(currentSong.id);
  const RepeatIcon = repeatMode === "one" ? Repeat1 : Repeat;
  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <>
      <AnimatePresence>
        {isFullPlayer && <FullPlayer />}
      </AnimatePresence>

      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="fixed bottom-0 left-0 right-0 z-50"
      >
        {/* Animated gradient progress bar */}
        <div className="h-[3px] bg-muted/20 relative overflow-hidden">
          <motion.div
            className="h-full rounded-r-full relative"
            style={{ width: `${progress}%`, background: "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--secondary)))" }}
          />
          {/* Glow dot at tip */}
          <motion.div
            className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-primary shadow-lg"
            style={{ left: `${progress}%`, boxShadow: "0 0 8px hsl(var(--primary))" }}
            animate={{ scale: isPlaying ? [1, 1.4, 1] : 1 }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        </div>

        <div className="gradient-player backdrop-blur-xl border-t border-border/30">
          {/* Mobile layout */}
          <div className="md:hidden flex items-center gap-3 px-3 py-2.5">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSong.id}
                initial={{ scale: 0.8, opacity: 0, rotate: -10 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0.8, opacity: 0, rotate: 10 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className="shrink-0"
              >
                <img
                  src={currentSong.coverUrl}
                  alt={currentSong.title}
                  className="w-12 h-12 rounded-xl object-cover shadow-lg cursor-pointer"
                  onClick={toggleFullPlayer}
                />
              </motion.div>
            </AnimatePresence>
            <div className="min-w-0 flex-1 cursor-pointer" onClick={toggleFullPlayer}>
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentSong.id + "-title"}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="text-sm font-semibold text-foreground truncate"
                >
                  {currentSong.title}
                </motion.p>
              </AnimatePresence>
              <div className="flex items-center gap-2">
                <p className="text-[11px] text-muted-foreground truncate">{currentSong.artist}</p>
                {isPlaying && (
                  <div className="opacity-60 scale-75 origin-left">
                    <AudioVisualizer isPlaying={isPlaying} variant="bars" size="xs" />
                  </div>
                )}
              </div>
            </div>
            <motion.button whileTap={{ scale: 0.8 }} onClick={() => toggleLike(currentSong.id)} className="shrink-0 p-1.5">
              <Heart size={18} className={`transition-all ${isLiked ? "fill-primary text-primary" : "text-muted-foreground"}`} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={togglePlay}
              className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center glow-primary shrink-0"
            >
              {isBuffering ? (
                <Loader2 size={18} className="text-primary-foreground animate-spin" />
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div key={isPlaying ? "pause" : "play"} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ duration: 0.15 }}>
                    {isPlaying ? <Pause size={18} className="text-primary-foreground" /> : <Play size={18} className="text-primary-foreground ml-0.5" />}
                  </motion.div>
                </AnimatePresence>
              )}
            </motion.button>
            <button onClick={nextTrack} className="text-muted-foreground shrink-0 p-1">
              <SkipForward size={18} fill="currentColor" />
            </button>
          </div>

          {/* Desktop layout */}
          <div className="hidden md:flex items-center h-[72px] px-4 lg:px-6 max-w-screen-2xl mx-auto">
            {/* Song info — left */}
            <div className="flex items-center gap-3 w-[28%] min-w-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSong.id}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="relative shrink-0"
                >
                  <img
                    src={currentSong.coverUrl}
                    alt={currentSong.title}
                    className="w-13 h-13 rounded-xl object-cover shadow-lg cursor-pointer hover:ring-2 hover:ring-primary/40 transition-all"
                    style={{ width: 52, height: 52 }}
                    onClick={toggleFullPlayer}
                  />
                  {isPlaying && (
                    <motion.div
                      animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full gradient-primary border-2 border-background"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
              <div className="min-w-0 cursor-pointer" onClick={toggleFullPlayer}>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={currentSong.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="text-sm font-semibold text-foreground truncate"
                  >
                    {currentSong.title}
                  </motion.p>
                </AnimatePresence>
                <div className="flex items-center gap-2">
                  <p className="text-[11px] text-muted-foreground truncate">{currentSong.artist}</p>
                  {isPlaying && (
                    <div className="opacity-40 hover:opacity-100 transition-opacity">
                      <AudioVisualizer isPlaying={isPlaying} variant="bars" size="xs" />
                    </div>
                  )}
                </div>
              </div>
              <motion.button whileTap={{ scale: 0.8 }} onClick={() => toggleLike(currentSong.id)} className="ml-1 shrink-0">
                <Heart
                  size={16}
                  className={`transition-all ${isLiked ? "fill-primary text-primary" : "text-muted-foreground hover:text-foreground"}`}
                />
              </motion.button>
            </div>

            {/* Controls — center */}
            <div className="flex flex-col items-center gap-1 w-[44%]">
              <div className="flex items-center gap-4">
                <button onClick={toggleShuffle} className={`transition-colors hover:scale-110 ${isShuffled ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                  <Shuffle size={15} />
                </button>
                <motion.button whileTap={{ scale: 0.85, x: -3 }} onClick={prevTrack} className="text-muted-foreground hover:text-foreground transition-colors">
                  <SkipBack size={17} fill="currentColor" />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.88 }}
                  whileHover={{ scale: 1.08 }}
                  onClick={togglePlay}
                  className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center transition-transform glow-primary"
                >
                  {isBuffering ? (
                    <Loader2 size={17} className="text-primary-foreground animate-spin" />
                  ) : (
                    <AnimatePresence mode="wait">
                      <motion.div key={isPlaying ? "p" : "r"} initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, rotate: 90 }} transition={{ duration: 0.15 }}>
                        {isPlaying ? <Pause size={17} className="text-primary-foreground" /> : <Play size={17} className="text-primary-foreground ml-0.5" />}
                      </motion.div>
                    </AnimatePresence>
                  )}
                </motion.button>
                <motion.button whileTap={{ scale: 0.85, x: 3 }} onClick={nextTrack} className="text-muted-foreground hover:text-foreground transition-colors">
                  <SkipForward size={17} fill="currentColor" />
                </motion.button>
                <button onClick={cycleRepeat} className={`transition-colors hover:scale-110 ${repeatMode !== "off" ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                  <RepeatIcon size={15} />
                </button>
              </div>
              <div className="flex items-center gap-2 w-full max-w-md">
                <span className="text-[10px] text-muted-foreground w-10 text-right font-mono">{formatDuration(Math.floor(currentTime))}</span>
                <Slider
                  value={[progress]}
                  max={100}
                  step={0.1}
                  onValueChange={([v]) => seek((v / 100) * songDuration)}
                  className="flex-1"
                />
                <span className="text-[10px] text-muted-foreground w-10 font-mono">{formatDuration(Math.floor(songDuration))}</span>
              </div>
            </div>

            {/* Volume + expand — right */}
            <div className="flex items-center justify-end gap-3 w-[28%]">
              <button
                onClick={toggleLyrics}
                className={`transition-colors hover:scale-110 ${isLyricsOpen ? "text-primary shadow-[0_0_10px_hsl(var(--primary)/0.3)]" : "text-muted-foreground hover:text-foreground"}`}
                title="Toggle Floating Lyrics"
              >
                <Mic2 size={16} />
              </button>
              <button
                onClick={toggleMiniPlayer}
                className={`transition-colors hover:scale-110 ${isMiniPlayer ? "text-primary shadow-[0_0_10px_hsl(var(--primary)/0.3)]" : "text-muted-foreground hover:text-foreground"}`}
                title="Toggle Mini Player"
              >
                <Monitor size={16} />
              </button>
              <button onClick={toggleMute} className="text-muted-foreground hover:text-foreground transition-colors">
                <VolumeIcon size={16} />
              </button>
              <Slider value={[isMuted ? 0 : volume * 100]} max={100} step={1} onValueChange={([v]) => setVolume(v / 100)} className="w-24" />
              <motion.button whileHover={{ scale: 1.15 }} onClick={toggleFullPlayer} className="ml-1 text-muted-foreground hover:text-foreground transition-colors">
                <Maximize2 size={15} />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}
