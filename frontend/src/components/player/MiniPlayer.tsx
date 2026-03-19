import { usePlayer } from "@/context/PlayerContext";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, SkipForward, X, Maximize2 } from "lucide-react";
import AudioVisualizer from "./AudioVisualizer";

export default function MiniPlayer() {
  const { currentSong, isPlaying, togglePlay, nextTrack, toggleMiniPlayer, toggleFullPlayer, isMiniPlayer } = usePlayer();

  if (!isMiniPlayer || !currentSong) return null;

  return (
    <AnimatePresence>
      <motion.div
        drag
        dragMomentum={false}
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="fixed bottom-24 right-6 z-[60] w-64 h-36 glass rounded-2xl shadow-2xl overflow-hidden border border-primary/20 flex flex-col group cursor-move shadow-primary/10"
      >
        {/* Top bar with controls */}
        <div className="flex items-center justify-between px-3 py-2 bg-background/40">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-6 h-6 rounded bg-primary/20 flex items-center justify-center shrink-0">
              <div className="flex items-center gap-0.5">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={isPlaying ? { height: [4, 10, 4] } : { height: 4 }}
                    transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                    className="w-0.5 rounded-full bg-primary"
                  />
                ))}
              </div>
            </div>
            <span className="text-[10px] font-bold text-foreground truncate uppercase tracking-widest opacity-60">Melodify Mini</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => { toggleMiniPlayer(); toggleFullPlayer(); }}
              className="p-1 hover:bg-primary/20 rounded-lg text-muted-foreground hover:text-primary transition-colors"
              title="Expand"
            >
              <Maximize2 size={12} />
            </button>
            <button
              onClick={toggleMiniPlayer}
              className="p-1 hover:bg-destructive/20 rounded-lg text-muted-foreground hover:text-destructive transition-colors"
              title="Close"
            >
              <X size={12} />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex items-center gap-3 p-3">
          <div className="relative w-16 h-16 rounded-xl overflow-hidden shadow-lg shrink-0 group-hover:scale-105 transition-transform">
            <img src={currentSong.coverUrl} alt={currentSong.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
               <button onClick={togglePlay} className="p-2 bg-primary rounded-full text-white shadow-lg">
                 {isPlaying ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
               </button>
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-foreground truncate leading-tight">{currentSong.title}</p>
            <p className="text-[10px] text-muted-foreground truncate mb-2">{currentSong.artist}</p>
            <div className="flex items-center gap-2">
               <button onClick={togglePlay} className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors">
                 {isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
               </button>
               <button onClick={nextTrack} className="p-1.5 rounded-lg hover:bg-muted/60 text-muted-foreground transition-colors">
                 <SkipForward size={14} fill="currentColor" />
               </button>
            </div>
          </div>
        </div>

        {/* Bottom visualizer mini bar */}
        <div className="h-1.5 w-full bg-primary/5 relative">
          <div className="absolute inset-0 flex items-end">
            <AudioVisualizer isPlaying={isPlaying} size="xs" variant="bars" />
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
