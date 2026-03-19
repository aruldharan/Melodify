import { songs } from "@/data/mockData";
import { usePlayer } from "@/context/PlayerContext";
import SongCard from "@/components/music/SongCard";
import { Sparkles, Sun, Moon, Dumbbell, BookOpen, Coffee, Zap, Heart } from "lucide-react";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";

const moodPlaylists = [
  { id: "mood-energy", name: "High Energy 🔥", icon: Zap, genres: ["EDM", "Pop"], color: "from-red-500 to-orange-500" },
  { id: "mood-chill", name: "Chill Vibes 🌊", icon: Coffee, genres: ["Lo-fi", "R&B"], color: "from-cyan-500 to-blue-500" },
  { id: "mood-focus", name: "Deep Focus 📚", icon: BookOpen, genres: ["Lo-fi", "Classical"], color: "from-emerald-500 to-teal-500" },
  { id: "mood-workout", name: "Workout 💪", icon: Dumbbell, genres: ["EDM", "Electronic"], color: "from-violet-500 to-purple-500" },
  { id: "mood-morning", name: "Morning Boost ☀️", icon: Sun, genres: ["Pop", "Indie Rock"], color: "from-amber-500 to-yellow-500" },
  { id: "mood-night", name: "Late Night 🌙", icon: Moon, genres: ["R&B", "Lo-fi"], color: "from-indigo-500 to-blue-700" },
];

export default function SmartPlaylistsPage() {
  const { playSong, likedSongs } = usePlayer();
  const [selectedMood, setSelectedMood] = useState(moodPlaylists[0]);

  const moodSongs = useMemo(() => {
    return songs.filter((s) => selectedMood.genres.includes(s.genre)).slice(0, 6);
  }, [selectedMood]);

  const dailyMix = useMemo(() => {
    const liked = songs.filter((s) => likedSongs.has(s.id));
    const rest = songs.filter((s) => !likedSongs.has(s.id));
    return [...liked.slice(0, 3), ...rest.slice(0, 3)];
  }, [likedSongs]);

  const weeklyDiscover = useMemo(() => {
    return [...songs].sort(() => Math.random() - 0.5).slice(0, 6);
  }, []);

  const recommended = useMemo(() => {
    return [...songs].sort((a, b) => b.plays - a.plays).slice(0, 6);
  }, []);

  return (
    <div className="p-4 md:p-6 space-y-8">
      <div className="flex items-center gap-2">
        <Sparkles size={20} className="text-primary" />
        <h1 className="text-2xl font-bold font-display text-foreground">Smart Playlists</h1>
      </div>

      {/* Mood selector */}
      <section>
        <h2 className="text-lg font-bold font-display text-foreground mb-3">Mood Playlists</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mb-4">
          {moodPlaylists.map((mood) => (
            <motion.button
              key={mood.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSelectedMood(mood)}
              className={`relative h-24 rounded-xl overflow-hidden bg-gradient-to-br ${mood.color} p-3 text-left transition-all ${
                selectedMood.id === mood.id ? "ring-2 ring-foreground scale-105" : ""
              }`}
            >
              <mood.icon size={20} className="text-primary-foreground mb-1" />
              <p className="text-xs font-bold text-primary-foreground">{mood.name}</p>
            </motion.button>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {moodSongs.map((song) => (
            <SongCard key={song.id} song={song} queue={moodSongs} />
          ))}
        </div>
      </section>

      {/* Daily Mix */}
      <section>
        <h2 className="text-lg font-bold font-display text-foreground mb-3">Daily Mix ✨</h2>
        <p className="text-xs text-muted-foreground mb-3">A personalized mix based on your likes</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {dailyMix.map((song) => (
            <SongCard key={song.id} song={song} queue={dailyMix} />
          ))}
        </div>
      </section>

      {/* Weekly Discovery */}
      <section>
        <h2 className="text-lg font-bold font-display text-foreground mb-3">Weekly Discovery 🎯</h2>
        <p className="text-xs text-muted-foreground mb-3">New songs we think you'll love</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {weeklyDiscover.map((song) => (
            <SongCard key={song.id} song={song} queue={weeklyDiscover} />
          ))}
        </div>
      </section>

      {/* Recommended */}
      <section>
        <h2 className="text-lg font-bold font-display text-foreground mb-3">Recommended For You 🎧</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {recommended.map((song) => (
            <SongCard key={song.id} song={song} queue={recommended} />
          ))}
        </div>
      </section>
    </div>
  );
}
