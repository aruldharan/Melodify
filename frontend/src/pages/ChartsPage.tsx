import { songs, formatPlays } from "@/data/mockData";
import { usePlayer } from "@/context/PlayerContext";
import { motion } from "framer-motion";
import { TrendingUp, Trophy, Crown, Medal, Play, Pause, Flame } from "lucide-react";

const podiumVariants = {
  hidden: { scaleY: 0, opacity: 0 },
  show: (i: number) => ({
    scaleY: 1,
    opacity: 1,
    transition: { delay: 0.3 + i * 0.15, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] as [number, number, number, number] },
  }),
};

function PodiumCard({ song, rank, height }: { song: typeof songs[0]; rank: number; height: string }) {
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer();
  const isActive = currentSong?.id === song.id;
  const medals = [
    { icon: Crown, color: "text-yellow-400", glow: "shadow-yellow-400/30", bg: "from-yellow-500/20 to-amber-500/10" },
    { icon: Medal, color: "text-gray-300", glow: "shadow-gray-300/20", bg: "from-gray-400/15 to-slate-400/5" },
    { icon: Trophy, color: "text-amber-600", glow: "shadow-amber-600/20", bg: "from-amber-600/15 to-orange-500/5" },
  ];
  const m = medals[rank];
  const Icon = m.icon;

  return (
    <motion.div
      custom={rank}
      variants={podiumVariants}
      initial="hidden"
      animate="show"
      style={{ height, originY: 1 }}
      className={`relative flex flex-col items-center justify-end rounded-t-2xl bg-gradient-to-t ${m.bg} border border-border/30 backdrop-blur-sm p-3 sm:p-4 cursor-pointer group`}
      onClick={() => (isActive ? togglePlay() : playSong(song, songs))}
    >
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute -top-5 w-10 h-10 rounded-full bg-card border border-border/50 flex items-center justify-center shadow-lg ${m.glow}`}
      >
        <Icon size={20} className={m.color} />
      </motion.div>
      <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shadow-xl mb-2 ring-2 ring-border/20 group-hover:ring-primary/40 transition-all">
        <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
        <div className="absolute inset-0 bg-background/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
          {isActive && isPlaying ? <Pause size={20} className="text-primary-foreground" /> : <Play size={20} className="text-primary-foreground" />}
        </div>
      </div>
      <p className="text-xs sm:text-sm font-bold text-foreground text-center truncate w-full">{song.title}</p>
      <p className="text-[10px] text-muted-foreground truncate w-full text-center">{song.artist}</p>
      <p className="text-[10px] font-mono text-primary mt-1">{formatPlays(song.plays)}</p>
    </motion.div>
  );
}

export default function ChartsPage() {
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer();
  const topSongs = [...songs].sort((a, b) => b.plays - a.plays);

  return (
    <div className="p-4 md:p-6 space-y-8 max-w-4xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <div className="w-12 h-12 rounded-xl gradient-warm flex items-center justify-center glow-accent">
          <TrendingUp size={24} className="text-accent-foreground" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-foreground flex items-center gap-2">
            Top Charts <Flame size={20} className="text-accent" />
          </h1>
          <p className="text-sm text-muted-foreground">Most played songs this week</p>
        </div>
      </motion.div>

      {/* Podium — top 3 */}
      <div className="flex items-end justify-center gap-2 sm:gap-4 pt-8 pb-4">
        <div className="flex-1 max-w-[140px]">
          <PodiumCard song={topSongs[1]} rank={1} height="180px" />
        </div>
        <div className="flex-1 max-w-[140px]">
          <PodiumCard song={topSongs[0]} rank={0} height="220px" />
        </div>
        <div className="flex-1 max-w-[140px]">
          <PodiumCard song={topSongs[2]} rank={2} height="150px" />
        </div>
      </div>

      {/* Rest of chart */}
      <div className="space-y-1">
        {topSongs.slice(3).map((song, i) => {
          const rank = i + 4;
          const isActive = currentSong?.id === song.id;
          return (
            <motion.div
              key={song.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.03 }}
              onClick={() => (isActive ? togglePlay() : playSong(song, topSongs))}
              className={`group flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl cursor-pointer transition-all ${
                isActive ? "bg-primary/10 ring-1 ring-primary/20" : "hover:bg-muted/40"
              }`}
            >
              <div className="w-8 text-center">
                <span className={`text-sm font-bold font-mono ${rank <= 10 ? "text-primary" : "text-muted-foreground"}`}>
                  {rank}
                </span>
              </div>
              <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-lg overflow-hidden shrink-0 shadow-md">
                <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                <div className="absolute inset-0 bg-background/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  {isActive && isPlaying ? <Pause size={16} className="text-foreground" /> : <Play size={16} className="text-foreground" />}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${isActive ? "text-primary" : "text-foreground"}`}>{song.title}</p>
                <p className="text-xs text-muted-foreground truncate">{song.artist}</p>
              </div>
              {/* Tiny bar chart indicator */}
              <div className="hidden sm:flex items-end gap-[2px] h-5">
                {[0.4, 0.7, 1, 0.6, 0.3].map((h, j) => (
                  <motion.div
                    key={j}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: 0.8 + i * 0.03 + j * 0.05 }}
                    style={{ height: `${h * 100}%`, originY: 1 }}
                    className={`w-[3px] rounded-full ${isActive ? "bg-primary" : "bg-muted-foreground/30"}`}
                  />
                ))}
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-medium text-foreground">{formatPlays(song.plays)}</p>
                <p className="text-[10px] text-muted-foreground">plays</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
