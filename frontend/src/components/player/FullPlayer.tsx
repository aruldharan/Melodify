import { usePlayer } from "@/context/PlayerContext";
import { formatDuration } from "@/data/mockData";
import {
  Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1,
  Heart, ChevronDown, Loader2, MoreVertical, Download, Share2,
  ListMusic, Mic2, Timer, Gauge, ChevronUp, Volume2, VolumeX, Volume1, X, Plus, Sparkles,
} from "lucide-react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { useState, useRef, useEffect } from "react";
import AudioVisualizer from "./AudioVisualizer";
import { getLyricsForSong } from "@/data/lyricsData";
import { useToast } from "@/hooks/use-toast";

const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
const sleepOptions = [
  { label: "Off", value: null },
  { label: "15m", value: 15 },
  { label: "30m", value: 30 },
  { label: "45m", value: 45 },
  { label: "1h", value: 60 },
];

type ViewMode = "artwork" | "lyrics" | "visualizer" | "queue";

export default function FullPlayer() {
  const {
    currentSong, isPlaying, currentTime, duration, volume, isMuted,
    isShuffled, repeatMode, playbackSpeed, sleepTimer, isBuffering, queue, reverbLevel,
    togglePlay, nextTrack, prevTrack, seek, setVolume,
    toggleMute, toggleShuffle, cycleRepeat, toggleLike,
    likedSongs, setPlaybackSpeed, setSleepTimer, setReverbLevel, toggleFullPlayer, playSong,
  } = usePlayer();

  const [viewMode, setViewMode] = useState<ViewMode>("artwork");
  const [showMore, setShowMore] = useState(false);
  const [showExtras, setShowExtras] = useState(false);
  const [showPlaylistSelector, setShowPlaylistSelector] = useState(false);
  const { toast } = useToast();
  const lyricsRef = useRef<HTMLDivElement>(null);
  const { customPlaylists, addToPlaylist } = usePlayer();

  if (!currentSong) return null;

  const songDuration = duration || currentSong.duration;
  const progress = songDuration > 0 ? (currentTime / songDuration) * 100 : 0;
  const isLiked = likedSongs.has(currentSong.id);
  const RepeatIcon = repeatMode === "one" ? Repeat1 : Repeat;
  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  const songLyrics = getLyricsForSong(currentSong.id);
  const currentLyricIdx = songLyrics.findIndex((l, i) => {
    const next = songLyrics[i + 1];
    return currentTime >= l.time && (!next || currentTime < next.time);
  });

  // Auto-scroll lyrics
  useEffect(() => {
    if (viewMode === "lyrics" && lyricsRef.current && currentLyricIdx !== -1) {
      const activeLine = lyricsRef.current.querySelector(`[data-lyric-idx="${currentLyricIdx}"]`);
      if (activeLine) {
        activeLine.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }
  }, [currentLyricIdx, viewMode]);

  const handleSwipe = (_e: any, info: PanInfo) => {
    if (info.offset.x < -80) nextTrack();
    else if (info.offset.x > 80) prevTrack();
    else if (info.offset.y > 100) toggleFullPlayer();
  };

  const upNext = queue.slice(
    queue.findIndex((s) => s.id === currentSong.id) + 1,
    queue.findIndex((s) => s.id === currentSong.id) + 6
  );

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 28, stiffness: 280 }}
      className="fixed inset-0 z-[100] flex flex-col overflow-hidden"
    >
      {/* Layered blurred background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.img
          key={currentSong.id}
          initial={{ scale: 1.4, opacity: 0 }}
          animate={{ scale: 1.15, opacity: 0.5 }}
          transition={{ duration: 1.5 }}
          src={currentSong.coverUrl}
          alt=""
          className="w-full h-full object-cover blur-[120px] saturate-[1.8]"
        />
        <div className="absolute inset-0 bg-background/50" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-transparent to-background/95" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        {/* Subtle noise texture overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\'/%3E%3C/svg%3E")' }} />
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 lg:px-8 pt-[env(safe-area-inset-top,12px)] pb-2">
        <button
          onClick={toggleFullPlayer}
          className="text-foreground/60 hover:text-foreground transition-colors p-2 -ml-2 rounded-full hover:bg-muted/20"
        >
          <ChevronDown size={26} />
        </button>

        {/* View mode pills */}
        <div className="flex items-center gap-0.5 glass rounded-full p-1">
          {(["artwork", "lyrics", "visualizer", "queue"] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`relative px-4 py-1.5 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.15em] transition-all ${
                viewMode === mode
                  ? "text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {viewMode === mode && (
                <motion.div
                  layoutId="viewmode-pill"
                  className="absolute inset-0 rounded-full gradient-primary glow-primary"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <span className="relative z-10">{mode}</span>
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowMore(!showMore)}
          className="text-foreground/60 hover:text-foreground transition-colors p-2 -mr-2 rounded-full hover:bg-muted/20"
        >
          <MoreVertical size={20} />
        </button>
      </div>

      {/* More options dropdown */}
      <AnimatePresence>
        {showMore && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              onClick={() => setShowMore(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute top-20 right-4 sm:right-6 z-50 glass rounded-2xl shadow-2xl py-2 min-w-[200px]"
            >
              {[
                { icon: ListMusic, label: "Add to Playlist" },
                { icon: Download, label: "Download" },
                { icon: Share2, label: "Share" },
                { icon: Timer, label: "Sleep Timer" },
                { icon: Gauge, label: "Playback Speed" },
                { icon: Mic2, label: "View Lyrics" },
              ].map(({ icon: Icon, label }) => (
                <button
                  key={label}
                  onClick={() => {
                    setShowMore(false);
                    if (label === "View Lyrics") setViewMode("lyrics");
                    if (label === "Add to Playlist") setShowPlaylistSelector(true);
                    if (label === "Sleep Timer" || label === "Playback Speed") setShowExtras(true);
                    if (label === "Download") toast({ title: "Downloading...", description: `${currentSong.title} saved to offline.` });
                    if (label === "Share") {
                      navigator.clipboard.writeText(window.location.href);
                      toast({ title: "Link copied!", description: "Share this song with your friends." });
                    }
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-foreground/80 hover:bg-muted/30 transition-colors"
                >
                  <Icon size={16} className="text-muted-foreground" />
                  {label}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content — swipeable, responsive layout */}
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.15}
        onDragEnd={handleSwipe}
        className="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center px-4 sm:px-8 lg:px-16 gap-4 lg:gap-12 overflow-hidden"
      >
        <AnimatePresence mode="wait">
          {viewMode === "artwork" && (
            <motion.div
              key="artwork"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center w-full lg:w-auto"
            >
              {/* Album art with premium shadow and glow */}
              <motion.div
                key={currentSong.id + "-art"}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="relative w-[65vw] max-w-[340px] sm:max-w-[380px] lg:max-w-[420px] aspect-square"
              >
                {/* Glow behind the artwork */}
                <div
                  className="absolute inset-0 rounded-3xl blur-[60px] opacity-40 scale-90"
                  style={{
                    backgroundImage: `url(${currentSong.coverUrl})`,
                    backgroundSize: "cover",
                  }}
                />
                <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/10 group">
                  <motion.img
                    animate={{ rotate: isPlaying ? 360 : 0 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    src={currentSong.coverUrl}
                    alt={currentSong.title}
                    className="w-full h-full object-cover"
                  />
                  {/* Premium Vinyl Shine Effect */}
                  <div className="absolute inset-0 vinyl-shine opacity-60 pointer-events-none group-hover:opacity-80 transition-opacity" />
                  {/* Subtle overlay shine */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent" />
                </div>
              </motion.div>

              {/* Visualizer */}
              {isPlaying && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 hidden sm:block"
                >
                  <AudioVisualizer isPlaying={isPlaying} variant="wave" size="sm" />
                </motion.div>
              )}
            </motion.div>
          )}

          {viewMode === "visualizer" && (
            <motion.div
              key="visualizer"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="w-full flex flex-col items-center justify-center gap-12"
            >
              <div className="relative group">
                <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full animate-pulse" />
                <AudioVisualizer isPlaying={isPlaying} variant="ring" size="lg" />
              </div>
              <div className="text-center space-y-2 relative z-10">
                <h2 className="text-2xl font-bold font-display text-primary animate-pulse">{currentSong.title}</h2>
                <p className="text-muted-foreground">{currentSong.artist}</p>
              </div>
            </motion.div>
          )}

          {viewMode === "lyrics" && (
            <motion.div
              key="lyrics"
              ref={lyricsRef}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-lg h-[55vh] sm:h-[450px] overflow-y-auto scrollbar-hidden space-y-6 py-12 mask-gradient-v relative"
            >
              {songLyrics.length > 0 ? (
                <>
                  <div className="h-[20vh]" /> {/* Top spacer */}
                  {songLyrics.map((line, i) => {
                    const isActive = i === currentLyricIdx;
                    return (
                      <motion.p
                        key={i}
                        data-lyric-idx={i}
                        animate={{
                          opacity: isActive ? 1 : 0.25,
                          scale: isActive ? 1.1 : 0.94,
                          color: isActive ? "hsl(var(--primary))" : "hsl(var(--foreground))",
                        }}
                        transition={{ 
                          type: "spring", 
                          stiffness: 150, 
                          damping: 20,
                          opacity: { duration: 0.2 } 
                        }}
                        className={`text-center text-xl sm:text-2xl lg:text-3xl font-display font-bold leading-tight cursor-pointer transition-all duration-300 ${
                          isActive ? "drop-shadow-[0_0_25px_hsl(var(--primary)/0.4)]" : "hover:opacity-60"
                        }`}
                        onClick={() => seek(line.time)}
                      >
                        {line.text}
                      </motion.p>
                    );
                  })}
                  <div className="h-[25vh]" /> {/* Bottom spacer */}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-muted-foreground/30">
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    <Mic2 size={64} />
                  </motion.div>
                  <p className="text-base font-medium">No lyrics available for this track</p>
                </div>
              )}
            </motion.div>
          )}

          {viewMode === "queue" && (
            <motion.div
              key="queue"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-lg overflow-y-auto scrollbar-hidden max-h-[50vh] sm:max-h-[400px]"
            >
              <p className="text-xs text-muted-foreground uppercase tracking-[0.2em] mb-4 font-semibold">
                Up Next
              </p>
              {upNext.length > 0 ? (
                upNext.map((song, i) => (
                  <motion.div
                    key={song.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => playSong(song, queue)}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/20 cursor-pointer transition-all group"
                  >
                    <span className="text-xs text-muted-foreground/40 w-5 font-mono">{i + 1}</span>
                    <img src={song.coverUrl} alt={song.title} className="w-11 h-11 rounded-lg object-cover shadow-md group-hover:shadow-lg transition-shadow" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{song.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{song.artist}</p>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">{formatDuration(song.duration)}</span>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-16">
                  <ListMusic size={40} className="mx-auto text-muted-foreground/15 mb-3" />
                  <p className="text-sm text-muted-foreground/40">No songs in queue</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Speed & sleep timer extras */}
      <AnimatePresence>
        {showExtras && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="relative z-10 px-4 sm:px-6 pb-2"
          >
            <div className="flex items-center justify-center gap-4 py-3 flex-wrap glass rounded-2xl px-4">
              <div className="flex items-center gap-2">
                <Gauge size={12} className="text-muted-foreground" />
                <div className="flex gap-0.5">
                  {speeds.map((s) => (
                    <button
                      key={s}
                      onClick={() => setPlaybackSpeed(s)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all ${
                        playbackSpeed === s
                          ? "gradient-primary text-primary-foreground glow-primary"
                          : "bg-muted/30 text-muted-foreground hover:bg-muted/50"
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              </div>
              <div className="w-px h-6 bg-border/30" />
              <div className="flex items-center gap-2">
                <Timer size={12} className="text-muted-foreground" />
                <div className="flex gap-0.5">
                  {sleepOptions.map((opt) => (
                    <button
                      key={opt.label}
                      onClick={() => setSleepTimer(opt.value)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all ${
                        sleepTimer === opt.value
                          ? "gradient-accent text-accent-foreground glow-accent"
                          : "bg-muted/30 text-muted-foreground hover:bg-muted/50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="w-px h-6 bg-border/30" />
              <div className="flex items-center gap-3 flex-1 min-w-[140px]">
                <Sparkles size={12} className="text-muted-foreground shrink-0" />
                <Slider
                  value={[reverbLevel * 100]}
                  max={100}
                  step={1}
                  onValueChange={([v]) => setReverbLevel(v / 100)}
                  className="flex-1"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom controls — premium */}
      <div className="relative z-10 px-4 sm:px-6 lg:px-8 pb-[env(safe-area-inset-bottom,24px)] pt-3 space-y-3 max-w-2xl mx-auto w-full">
        {/* Song info row */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <motion.h2
              key={currentSong.id + "t"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xl sm:text-2xl font-bold font-display text-foreground truncate"
            >
              {currentSong.title}
            </motion.h2>
            <p className="text-sm text-muted-foreground truncate mt-0.5">
              {currentSong.artist} • {currentSong.album}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={() => toggleLike(currentSong.id)}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                isLiked
                  ? "gradient-primary glow-primary"
                  : "bg-muted/20 hover:bg-muted/40"
              }`}
            >
              <Heart
                size={18}
                className={isLiked ? "fill-primary-foreground text-primary-foreground" : "text-muted-foreground"}
              />
            </motion.button>
            <button
              onClick={() => setShowMore(!showMore)}
              className="w-10 h-10 rounded-full bg-muted/20 hover:bg-muted/40 flex items-center justify-center transition-colors"
            >
              <MoreVertical size={16} className="text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Progress bar — cyan accent like reference */}
        <div className="space-y-1">
          <Slider
            value={[progress]}
            max={100}
            step={0.1}
            onValueChange={([v]) => seek((v / 100) * songDuration)}
            className="w-full [&_[role=slider]]:w-3 [&_[role=slider]]:h-3 [&_[role=slider]]:bg-secondary [&_[role=slider]]:border-0 [&_[role=slider]]:shadow-[0_0_10px_hsl(var(--secondary)/0.5)] [&_[data-orientation=horizontal]>[data-orientation=horizontal]]:bg-secondary [&_[data-orientation=horizontal]>[data-orientation=horizontal]]:h-1"
          />
          <div className="flex justify-between">
            <span className="text-[10px] text-muted-foreground font-mono tracking-wider">
              {formatDuration(Math.floor(currentTime))}
            </span>
            <span className="text-[10px] text-muted-foreground font-mono tracking-wider">
              {formatDuration(Math.floor(songDuration))}
            </span>
          </div>
        </div>

        {/* Transport controls */}
        <div className="flex items-center justify-between px-2 sm:px-6">
          <button
            onClick={toggleShuffle}
            className={`p-2.5 rounded-full transition-all ${
              isShuffled ? "text-primary glow-primary bg-primary/10" : "text-muted-foreground hover:text-foreground hover:bg-muted/20"
            }`}
          >
            <Shuffle size={20} />
          </button>

          <button
            onClick={prevTrack}
            className="text-foreground hover:scale-110 active:scale-90 transition-transform p-2"
          >
            <SkipBack size={28} fill="currentColor" />
          </button>

          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={togglePlay}
            className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full gradient-primary flex items-center justify-center glow-primary hover:scale-105 transition-transform ring-2 ring-primary/20 ring-offset-2 ring-offset-background"
          >
            {isBuffering ? (
              <Loader2 size={28} className="text-primary-foreground animate-spin" />
            ) : isPlaying ? (
              <Pause size={28} className="text-primary-foreground" />
            ) : (
              <Play size={28} className="text-primary-foreground ml-1" />
            )}
          </motion.button>

          <button
            onClick={nextTrack}
            className="text-foreground hover:scale-110 active:scale-90 transition-transform p-2"
          >
            <SkipForward size={28} fill="currentColor" />
          </button>

          <button
            onClick={cycleRepeat}
            className={`p-2.5 rounded-full transition-all ${
              repeatMode !== "off" ? "text-primary glow-primary bg-primary/10" : "text-muted-foreground hover:text-foreground hover:bg-muted/20"
            }`}
          >
            <RepeatIcon size={20} />
          </button>
        </div>

        {/* Volume (desktop) + extras toggle */}
        <div className="flex items-center justify-between">
          <div className="hidden sm:flex items-center gap-2 flex-1">
            <button onClick={toggleMute} className="text-muted-foreground hover:text-foreground transition-colors">
              <VolumeIcon size={16} />
            </button>
            <Slider
              value={[isMuted ? 0 : volume * 100]}
              max={100}
              step={1}
              onValueChange={([v]) => setVolume(v / 100)}
              className="w-24"
            />
          </div>
          <button
            onClick={() => setShowExtras(!showExtras)}
            className="mx-auto text-muted-foreground/40 hover:text-muted-foreground transition-colors"
          >
            <ChevronUp size={18} className={`transition-transform duration-300 ${showExtras ? "rotate-180" : ""}`} />
          </button>
          <div className="hidden sm:block flex-1" />
        </div>
      </div>
      {/* Playlist Selector Overlay */}
      <AnimatePresence>
        {showPlaylistSelector && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-background/80 backdrop-blur-md z-[110]"
              onClick={() => setShowPlaylistSelector(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute bottom-0 left-0 right-0 z-[120] glass rounded-t-[32px] p-6 max-h-[70vh] flex flex-col"
            >
              <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-6" />
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold font-display">Add to Playlist</h3>
                <button
                  onClick={() => setShowPlaylistSelector(false)}
                  className="p-2 rounded-full hover:bg-muted/30 text-muted-foreground"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto scrollbar-hidden space-y-3 pb-8">
                {customPlaylists.length === 0 ? (
                  <div className="text-center py-12">
                    <Sparkles size={40} className="mx-auto text-muted-foreground/20 mb-3" />
                    <p className="text-muted-foreground font-medium">No custom playlists found</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">Create one in your library first</p>
                  </div>
                ) : (
                  customPlaylists.map((pl) => (
                    <motion.button
                      key={pl.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        addToPlaylist(pl.id, currentSong.id);
                        setShowPlaylistSelector(false);
                      }}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl bg-muted/20 hover:bg-muted/40 transition-all text-left group"
                    >
                      <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
                        <ListMusic size={20} className="text-primary-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-foreground group-hover:text-primary transition-colors truncate">{pl.name}</p>
                        <p className="text-xs text-muted-foreground">{pl.songs.length} songs</p>
                      </div>
                      <Plus size={18} className="text-muted-foreground group-hover:text-primary transition-colors" />
                    </motion.button>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
