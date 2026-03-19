import { usePlayer } from "@/context/PlayerContext";
import { formatDuration, formatPlays } from "@/data/mockData";
import { Play, Clock, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function RecentlyPlayedPage() {
  const { recentlyPlayed, playSong, currentSong, isPlaying } = usePlayer();

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center">
          <Clock size={24} className="text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">Recently Played</h1>
          <p className="text-sm text-muted-foreground">{recentlyPlayed.length} songs</p>
        </div>
      </div>

      {recentlyPlayed.length === 0 ? (
        <div className="text-center py-20">
          <Clock size={48} className="mx-auto text-muted-foreground/20 mb-4" />
          <p className="text-muted-foreground">No recently played songs yet.</p>
          <p className="text-sm text-muted-foreground/60 mt-1">Start listening to build your history!</p>
        </div>
      ) : (
        <div className="space-y-1">
          <AnimatePresence>
            {recentlyPlayed.map((song, i) => {
              const isCurrent = currentSong?.id === song.id;
              return (
                <motion.div
                  key={song.id + i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => playSong(song, recentlyPlayed)}
                  className={`group flex items-center gap-4 px-4 py-3 rounded-xl cursor-pointer transition-colors ${
                    isCurrent ? "bg-primary/10" : "hover:bg-muted/40"
                  }`}
                >
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0">
                    <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Play size={16} className="text-white" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${isCurrent ? "text-primary" : "text-foreground"}`}>
                      {song.title}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{song.artist} · {song.album}</p>
                  </div>
                  <span className="text-xs text-muted-foreground hidden sm:block">{formatPlays(song.plays)} plays</span>
                  <span className="text-xs text-muted-foreground">{formatDuration(song.duration)}</span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
