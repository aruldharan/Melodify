import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Music2, Headphones, Radio, Disc3, Zap, Moon, Guitar, Piano, Music, 
  Sparkles, X, Loader2, Play, Shuffle 
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import SongCard from "@/components/music/SongCard";

const genreIcons: Record<string, any> = {
  Electronic: Zap,
  "Indie Rock": Guitar,
  "R&B": Headphones,
  EDM: Radio,
  Pop: Music2,
  "Lo-fi": Moon,
  "Hip Hop": Disc3,
  Jazz: Piano,
  Classical: Piano,
  Tamil: Music,
};

const genreGradients: Record<string, string> = {
  Electronic: "from-blue-500 to-purple-600",
  "Indie Rock": "from-orange-500 to-red-600",
  "R&B": "from-pink-500 to-rose-600",
  EDM: "from-cyan-400 to-blue-600",
  Pop: "from-violet-500 to-pink-500",
  "Lo-fi": "from-teal-500 to-emerald-600",
  "Hip Hop": "from-yellow-500 to-orange-600",
  Jazz: "from-amber-500 to-yellow-600",
  Classical: "from-slate-400 to-gray-600",
  Tamil: "from-yellow-500 to-red-600",
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

const cardVariant = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] as any } },
};

export default function GenrePage() {
  const { session } = useAuth();
  const [selected, setSelected] = useState<string | null>(null);

  const { data: genres = [], isLoading: loadingGenres } = useQuery({
    queryKey: ['genres'],
    queryFn: async () => {
      const res = await apiFetch('/api/songs/genres');
      if (!res.ok) throw new Error('Failed to fetch genres');
      return res.json() as Promise<{ genre: string, count: number }[]>;
    }
  });

  const { data: filteredSongs = [], isLoading: loadingSongs } = useQuery({
    queryKey: ['songs-by-genre', selected],
    queryFn: async () => {
      if (!selected) return [];
      const res = await apiFetch(`/api/songs/search?genre=${encodeURIComponent(selected)}`);
      if (!res.ok) throw new Error('Failed to fetch songs');
      const data = await res.json();
      return data.map((s: any) => ({
        id: s.id,
        title: s.title,
        artist: s.artist,
        album: s.album || "Unknown Album",
        duration: s.duration || 0,
        coverUrl: s.cover_image_path || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
        audioUrl: s.file_path,
        genre: s.genre,
        liked: false // Will be handled by context if needed
      }));
    },
    enabled: !!selected
  });

  return (
    <div className="p-4 md:p-6 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center glow-primary">
          <Disc3 size={22} className="text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-display text-foreground">Browse Genres</h1>
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            <Sparkles size={12} className="text-primary" /> Explore music by genre
          </p>
        </div>
      </motion.div>

      {/* Genre grid */}
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3"
      >
        {loadingGenres ? (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-muted-foreground">
            <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
            <p>Loading genres...</p>
          </div>
        ) : genres.length === 0 ? (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-muted-foreground">
            <Sparkles className="w-8 h-8 mb-4 opacity-20" />
            <p>No genres found</p>
          </div>
        ) : (
          genres.map(({ genre, count }: { genre: string, count: number }) => {
            const Icon = genreIcons[genre] || Music2;
            const isActive = selected === genre;
            const gradient = genreGradients[genre] || "from-muted to-muted";
            return (
              <motion.button
                key={genre}
                variants={cardVariant}
                whileHover={{ scale: 1.04, y: -4 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setSelected(isActive ? null : genre)}
                className={`relative overflow-hidden rounded-2xl p-5 text-left transition-all group ${
                  isActive
                    ? "ring-2 ring-primary/50 shadow-lg"
                    : "hover:shadow-md"
                }`}
              >
                {/* Background gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${gradient} transition-opacity duration-300 ${
                  isActive ? "opacity-25" : "opacity-15 group-hover:opacity-20"
                }`} />
                
                {/* Shine effect on hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                  <div className="absolute -inset-full bg-gradient-to-r from-transparent via-foreground/5 to-transparent rotate-12 translate-x-[-100%] group-hover:translate-x-[200%] transition-transform duration-1000" />
                </div>

                <div className="relative z-10">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-3 shadow-lg ${
                    isActive ? "scale-110" : "group-hover:scale-105"
                  } transition-transform`}>
                    <Icon size={20} className="text-primary-foreground" />
                  </div>
                  <p className="font-display font-bold text-foreground text-base">{genre}</p>
                  <p className="text-xs text-muted-foreground mt-1">{count} track{count !== 1 ? 's' : ''}</p>
                </div>

                {/* Active check */}
                {isActive && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-3 right-3 w-6 h-6 rounded-full gradient-primary flex items-center justify-center"
                  >
                    <X size={12} className="text-primary-foreground" />
                  </motion.div>
                )}
              </motion.button>
            );
          })
        )}
      </motion.div>

      {/* Selected genre songs */}
      <AnimatePresence mode="wait">
        {selected && (
          <motion.section
            key={selected}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-3 mb-5">
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${genreGradients[selected] || "from-muted to-muted"} flex items-center justify-center`}>
                {(() => { const I = genreIcons[selected] || Music2; return <I size={14} className="text-primary-foreground" />; })()}
              </div>
              <h2 className="text-xl font-bold font-display text-foreground">{selected}</h2>
              <span className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
                {loadingSongs ? "..." : `${filteredSongs.length} songs`}
              </span>
            </div>
            <motion.div
              variants={stagger}
              initial="hidden"
              animate="show"
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
            >
              {filteredSongs.map((song: any) => (
                <motion.div key={song.id} variants={cardVariant}>
                  <SongCard song={song} queue={filteredSongs} />
                </motion.div>
              ))}
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
