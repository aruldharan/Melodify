import { usePlayer } from "@/context/PlayerContext";
import { formatDuration } from "@/data/mockData";
import { Play, Pause, X, GripVertical, Music, Trash2 } from "lucide-react";
import { motion, AnimatePresence, Reorder } from "framer-motion";

export default function QueuePage() {
  const { currentSong, isPlaying, queue, playSong, togglePlay, setQueue, removeFromQueue } = usePlayer();

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold font-display text-foreground">Queue</h1>

      {/* Now Playing */}
      {currentSong && (
        <section>
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">Now Playing</h2>
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-primary/10 border border-primary/20 glass">
            <img src={currentSong.coverUrl} alt={currentSong.title} className="w-14 h-14 rounded-xl object-cover shadow-lg" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-primary truncate">{currentSong.title}</p>
              <p className="text-xs text-muted-foreground truncate">{currentSong.artist}</p>
            </div>
            <button onClick={togglePlay} className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center glow-primary">
              {isPlaying ? <Pause size={16} className="text-primary-foreground" /> : <Play size={16} className="text-primary-foreground ml-0.5" />}
            </button>
          </div>
        </section>
      )}

      {/* Upcoming */}
      <section>
        <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">
          Next Up • {queue.length} songs
        </h2>
        
        {queue.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground text-sm">
            <Music size={40} className="mx-auto mb-3 opacity-40" />
            <p>Queue is empty. Play some songs!</p>
          </div>
        ) : (
          <Reorder.Group axis="y" values={queue} onReorder={setQueue} className="space-y-2">
            <AnimatePresence>
              {queue.map((song, i) => {
                const isNowPlaying = currentSong?.id === song.id;
                
                return (
                  <Reorder.Item
                    key={song.id + i}
                    value={song}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-grab active:cursor-grabbing transition-all ${
                      isNowPlaying ? "bg-primary/5 border border-primary/10" : "hover:bg-muted/40 glass"
                    }`}
                  >
                    <div className="text-muted-foreground shrink-0 opacity-40 group-hover:opacity-100">
                      <GripVertical size={16} />
                    </div>
                    <img src={song.coverUrl} alt={song.title} className="w-10 h-10 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0" onClick={() => playSong(song, queue)}>
                      <p className={`text-sm font-medium truncate ${isNowPlaying ? "text-primary" : "text-foreground group-hover:text-primary transition-colors"}`}>
                        {song.title}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{song.artist}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-muted-foreground font-mono">{formatDuration(song.duration)}</span>
                      <button 
                        onClick={(e) => { e.stopPropagation(); removeFromQueue(i); }}
                        className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </Reorder.Item>
                );
              })}
            </AnimatePresence>
          </Reorder.Group>
        )}
      </section>
    </div>
  );
}
