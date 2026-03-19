import { songs } from "@/data/mockData";
import { usePlayer } from "@/context/PlayerContext";
import { motion } from "framer-motion";
import { Smile, CloudRain, Zap, Heart, Moon, Sun, Coffee, PartyPopper, Play, Music2 } from "lucide-react";
import { useState } from "react";
import SongCard from "@/components/music/SongCard";

const moods = [
  { id: "happy", label: "Happy", icon: Smile, genres: ["Pop", "EDM"], gradient: "from-yellow-400 to-orange-500", emoji: "😊", description: "Bright beats & feel-good vibes" },
  { id: "sad", label: "Sad", icon: CloudRain, genres: ["Indie Rock", "Lo-fi"], gradient: "from-blue-400 to-slate-500", emoji: "😢", description: "Melancholy melodies for reflection" },
  { id: "energetic", label: "Energetic", icon: Zap, genres: ["EDM", "Electronic"], gradient: "from-red-500 to-orange-500", emoji: "⚡", description: "High-octane energy boost" },
  { id: "romantic", label: "Romantic", icon: Heart, genres: ["R&B"], gradient: "from-pink-500 to-rose-500", emoji: "💕", description: "Soulful love songs" },
  { id: "sleepy", label: "Sleepy", icon: Moon, genres: ["Lo-fi"], gradient: "from-indigo-500 to-purple-600", emoji: "🌙", description: "Drift off to dreamland" },
  { id: "morning", label: "Morning", icon: Sun, genres: ["Pop", "Indie Rock"], gradient: "from-amber-400 to-yellow-500", emoji: "☀️", description: "Start your day right" },
  { id: "focus", label: "Focus", icon: Coffee, genres: ["Lo-fi", "Electronic"], gradient: "from-teal-500 to-cyan-500", emoji: "☕", description: "Deep concentration mode" },
  { id: "party", label: "Party", icon: PartyPopper, genres: ["EDM", "Pop"], gradient: "from-violet-500 to-pink-500", emoji: "🎉", description: "Turn up the volume" },
];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const cardPop = {
  hidden: { opacity: 0, scale: 0.85, y: 20 },
  show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 20 } },
};

export default function MoodPage() {
  const { playSong } = usePlayer();
  const [activeMood, setActiveMood] = useState<string | null>(null);

  const getMoodSongs = (mood: typeof moods[0]) =>
    songs.filter((s) => mood.genres.includes(s.genre)).sort(() => Math.random() - 0.5);

  const playMood = (mood: typeof moods[0]) => {
    setActiveMood(mood.id);
    const moodSongs = getMoodSongs(mood);
    if (moodSongs.length > 0) playSong(moodSongs[0], moodSongs);
  };

  const activeMoodData = moods.find((m) => m.id === activeMood);
  const activeSongs = activeMoodData ? getMoodSongs(activeMoodData) : [];

  return (
    <div className="p-4 md:p-6 space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl gradient-warm flex items-center justify-center glow-accent">
          <Smile size={22} className="text-accent-foreground" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-display text-foreground">Mood</h1>
          <p className="text-sm text-muted-foreground">Pick your vibe, we handle the rest</p>
        </div>
      </motion.div>

      {/* Mood grid */}
      <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {moods.map((mood) => {
          const isActive = activeMood === mood.id;
          return (
            <motion.button
              key={mood.id}
              variants={cardPop}
              whileHover={{ scale: 1.05, y: -6 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => playMood(mood)}
              className={`relative overflow-hidden rounded-2xl p-6 text-left group transition-all ${
                isActive ? "ring-2 ring-primary/50 shadow-xl" : "hover:shadow-lg"
              }`}
            >
              {/* Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${mood.gradient} transition-opacity ${
                isActive ? "opacity-25" : "opacity-15 group-hover:opacity-20"
              }`} />

              {/* Floating particles */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    className={`absolute w-1.5 h-1.5 rounded-full bg-gradient-to-br ${mood.gradient}`}
                    style={{ left: `${20 + i * 30}%`, top: `${30 + i * 20}%` }}
                    animate={{
                      y: [0, -15, 0],
                      opacity: [0.3, 0.7, 0.3],
                      scale: [1, 1.5, 1],
                    }}
                    transition={{ duration: 3 + i, repeat: Infinity, delay: i * 0.5 }}
                  />
                ))}
              </div>

              <div className="relative z-10">
                <motion.span
                  className="text-4xl block"
                  animate={isActive ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ duration: 0.5 }}
                >
                  {mood.emoji}
                </motion.span>
                <p className="font-display font-bold text-foreground text-lg mt-3">{mood.label}</p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{mood.description}</p>
                <div className="flex items-center gap-1.5 mt-3">
                  <Music2 size={10} className="text-muted-foreground" />
                  <span className="text-[10px] text-muted-foreground">
                    {songs.filter((s) => mood.genres.includes(s.genre)).length} tracks
                  </span>
                </div>
              </div>

              {/* Play indicator */}
              {isActive && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-3 right-3 w-7 h-7 rounded-full gradient-primary flex items-center justify-center glow-primary"
                >
                  <Play size={12} className="text-primary-foreground ml-0.5" fill="currentColor" />
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </motion.div>

      {/* Active mood songs */}
      {activeMoodData && activeSongs.length > 0 && (
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 mb-5">
            <span className="text-2xl">{activeMoodData.emoji}</span>
            <h2 className="text-xl font-bold font-display text-foreground">{activeMoodData.label} Vibes</h2>
            <span className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full">{activeSongs.length} songs</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {activeSongs.slice(0, 12).map((song) => (
              <SongCard key={song.id} song={song} queue={activeSongs} />
            ))}
          </div>
        </motion.section>
      )}
    </div>
  );
}
