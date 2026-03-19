import { songs, artists } from "@/data/mockData";
import { usePlayer } from "@/context/PlayerContext";
import { motion } from "framer-motion";
import { Radio, Play, Wifi, Waves, Sparkles } from "lucide-react";
import { useState } from "react";

const stations = [
  { id: "r1", name: "Chill Beats Radio", description: "Relaxing lo-fi and ambient music", genre: "Lo-fi", gradient: "from-teal-500 to-emerald-600" },
  { id: "r2", name: "Electronic Pulse", description: "Non-stop electronic & synthwave", genre: "Electronic", gradient: "from-blue-500 to-purple-600" },
  { id: "r3", name: "Pop Hits FM", description: "Today's biggest pop hits", genre: "Pop", gradient: "from-pink-500 to-rose-600" },
  { id: "r4", name: "Indie Underground", description: "Discover fresh indie tracks", genre: "Indie Rock", gradient: "from-orange-500 to-amber-600" },
  { id: "r5", name: "R&B Soul Station", description: "Smooth R&B and soulful vibes", genre: "R&B", gradient: "from-violet-500 to-purple-600" },
  { id: "r6", name: "EDM Energy", description: "High energy dance anthems", genre: "EDM", gradient: "from-cyan-400 to-blue-600" },
  { id: "r7", name: "Tamil Hits Radio", description: "Best of Kollywood & Tamil indie", genre: "Tamil", gradient: "from-yellow-500 to-red-600" },
];

function WaveformBars({ active }: { active: boolean }) {
  return (
    <div className="flex items-end gap-[2px] h-4">
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.div
          key={i}
          className="w-[3px] rounded-full bg-primary"
          animate={active ? { height: [4, 14, 6, 12, 4] } : { height: 4 }}
          transition={active ? { duration: 0.8, repeat: Infinity, delay: i * 0.1, ease: "easeInOut" } : {}}
        />
      ))}
    </div>
  );
}

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const cardVariant = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 25 } },
};

export default function RadioPage() {
  const { playSong } = usePlayer();
  const [activeStation, setActiveStation] = useState<string | null>(null);

  const startRadio = (station: typeof stations[0]) => {
    setActiveStation(station.id);
    const genreSongs = songs.filter((s) => s.genre === station.genre);
    const shuffled = [...genreSongs].sort(() => Math.random() - 0.5);
    const allShuffled = [...shuffled, ...songs.filter((s) => s.genre !== station.genre).sort(() => Math.random() - 0.5)];
    if (allShuffled.length > 0) playSong(allShuffled[0], allShuffled);
  };

  return (
    <div className="p-4 md:p-6 space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl gradient-accent flex items-center justify-center glow-secondary">
          <Radio size={22} className="text-secondary-foreground" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-display text-foreground">Radio</h1>
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            <Waves size={12} className="text-secondary" /> Curated stations for every mood
          </p>
        </div>
      </motion.div>

      {/* Stations */}
      <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stations.map((station) => {
          const isActive = activeStation === station.id;
          return (
            <motion.div
              key={station.id}
              variants={cardVariant}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => startRadio(station)}
              className={`relative overflow-hidden rounded-2xl p-6 cursor-pointer transition-all group ${
                isActive ? "ring-2 ring-primary/50 shadow-xl" : "hover:shadow-lg"
              }`}
            >
              {/* Background gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${station.gradient} transition-opacity ${
                isActive ? "opacity-20" : "opacity-10 group-hover:opacity-15"
              }`} />

              {/* Animated rings for active */}
              {isActive && (
                <div className="absolute inset-0 pointer-events-none">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="absolute top-4 right-4 w-3 h-3 rounded-full border border-primary/40"
                      animate={{ scale: [1, 3, 4], opacity: [0.5, 0.2, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: i * 0.6 }}
                    />
                  ))}
                </div>
              )}

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    {isActive ? (
                      <WaveformBars active />
                    ) : (
                      <Wifi size={16} className="text-muted-foreground group-hover:text-secondary transition-colors" />
                    )}
                    {isActive && (
                      <motion.span
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="text-[10px] uppercase tracking-wider text-primary font-bold"
                      >
                        Now Playing
                      </motion.span>
                    )}
                  </div>
                  <motion.div
                    whileHover={{ scale: 1.15, rotate: 5 }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isActive ? "gradient-primary glow-primary" : "bg-muted group-hover:bg-primary/20"
                    }`}
                  >
                    <Play size={18} className={`ml-0.5 ${isActive ? "text-primary-foreground" : "text-foreground"}`} fill={isActive ? "currentColor" : "none"} />
                  </motion.div>
                </div>
                <h3 className="font-display font-bold text-foreground text-lg">{station.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{station.description}</p>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-[10px] text-muted-foreground bg-muted/80 px-2 py-0.5 rounded-full">{station.genre}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Artist-based radio */}
      <div>
        <div className="flex items-center gap-2 mb-5">
          <Sparkles size={16} className="text-primary" />
          <h2 className="text-xl font-bold font-display text-foreground">Artist Radio</h2>
        </div>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {artists.map((artist) => (
            <motion.div
              key={artist.id}
              variants={cardVariant}
              whileHover={{ y: -6, scale: 1.03 }}
              onClick={() => {
                const artistSongs = songs.filter((s) => s.artistId === artist.id);
                const others = songs.filter((s) => s.artistId !== artist.id).sort(() => Math.random() - 0.5);
                const q = [...artistSongs, ...others];
                if (q.length > 0) playSong(q[0], q);
              }}
              className="group flex flex-col items-center gap-3 p-4 rounded-xl glass cursor-pointer hover:ring-1 hover:ring-primary/20 transition-all"
            >
              <div className="relative w-20 h-20 rounded-full overflow-hidden ring-2 ring-border/30 group-hover:ring-primary/40 transition-all shadow-lg">
                <img src={artist.imageUrl} alt={artist.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-background/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Play size={16} className="text-primary-foreground" fill="currentColor" />
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">{artist.name}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Radio</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
