import { useState, useMemo, useEffect } from "react";
import { artists, albums, playlists, genres } from "@/data/mockData";
import SongRow from "@/components/music/SongRow";
import ArtistCard from "@/components/music/ArtistCard";
import PlaylistCard from "@/components/music/PlaylistCard";
import { Search, X, Clock, Sparkles, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

const genreColors = [
  "from-pink-500 to-rose-600",
  "from-cyan-500 to-blue-600",
  "from-amber-500 to-orange-600",
  "from-emerald-500 to-teal-600",
  "from-violet-500 to-purple-600",
  "from-red-500 to-pink-600",
  "from-sky-500 to-indigo-600",
  "from-lime-500 to-green-600",
  "from-fuchsia-500 to-pink-600",
  "from-yellow-500 to-amber-600",
];
import { apiFetch } from "@/lib/api";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery.trim()) return [];
      const response = await apiFetch(`/api/songs/search?q=${encodeURIComponent(debouncedQuery)}`);
      if (!response.ok) throw new Error("Search failed");
      return await response.json();
    },
    enabled: debouncedQuery.length > 0
  });

  const handleSearch = (q: string) => {
    setQuery(q);
    if (q.trim() && !searchHistory.includes(q.trim()) && q.length > 2) {
      // Logic to add to history could be here, but maybe on enter or selection
    }
  };

  const filtered = useMemo(() => {
    let result = searchResults || [];
    if (selectedGenre !== "All") {
      result = result.filter((s: any) => s.genre === selectedGenre);
    }
    return result;
  }, [searchResults, selectedGenre]);

  const filteredArtists = useMemo(() => {
    if (!debouncedQuery) return [];
    const q = debouncedQuery.toLowerCase();
    return artists.filter((a) => a.name.toLowerCase().includes(q));
  }, [debouncedQuery]);

  const filteredAlbums = useMemo(() => {
    if (!debouncedQuery) return [];
    const q = debouncedQuery.toLowerCase();
    return albums.filter((a) => a.title.toLowerCase().includes(q) || a.artistName.toLowerCase().includes(q));
  }, [debouncedQuery]);

  const filteredPlaylists = useMemo(() => {
    if (!debouncedQuery) return [];
    const q = debouncedQuery.toLowerCase();
    return playlists.filter((p) => p.name.toLowerCase().includes(q));
  }, [debouncedQuery]);

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Search header with animated input */}
      <div>
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl sm:text-3xl font-bold font-display text-foreground mb-4"
        >
          Search
        </motion.h1>
        <motion.div
          animate={{
            boxShadow: isFocused ? "0 0 0 2px hsl(var(--primary) / 0.3), 0 8px 25px -5px hsl(var(--primary) / 0.15)" : "0 0 0 0px transparent",
          }}
          className="relative max-w-lg rounded-full overflow-hidden"
        >
          <Search size={18} className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${isFocused ? "text-primary" : "text-muted-foreground"}`} />
          <input
            type="text"
            placeholder="Songs, artists, albums, playlists..."
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="w-full bg-muted rounded-full pl-11 pr-10 py-3.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all"
          />
          <AnimatePresence>
            {query && (
              <motion.button
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-muted-foreground/20 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={12} />
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Search history chips with animation */}
      <AnimatePresence>
        {!query && searchHistory.length > 0 && (
          <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold font-display text-foreground flex items-center gap-2">
                <Clock size={14} /> Recent Searches
              </h2>
              <button onClick={() => setSearchHistory([])} className="text-xs text-primary hover:underline">Clear all</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {searchHistory.map((h, i) => (
                <motion.button
                  key={h}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setQuery(h)}
                  className="px-3.5 py-2 rounded-full text-xs bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-all hover:ring-1 hover:ring-primary/20"
                >
                  {h}
                </motion.button>
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Browse genres with stagger animation */}
      {!query && (
        <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          <h2 className="text-lg font-bold font-display text-foreground mb-3 flex items-center gap-2">
            <Sparkles size={16} className="text-primary" /> Browse All
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {genres.filter((g) => g !== "All").map((genre, i) => (
              <motion.button
                key={genre}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ scale: 1.04, y: -4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => { setSelectedGenre(genre); setQuery(" "); setTimeout(() => setQuery(""), 0); setSelectedGenre(genre); }}
                className={`relative h-28 sm:h-32 rounded-2xl overflow-hidden bg-gradient-to-br ${genreColors[i % genreColors.length]} p-4 text-left shadow-lg group`}
              >
                <span className="text-sm sm:text-base font-bold font-display text-foreground relative z-10">{genre}</span>
                <div className="absolute inset-0 bg-gradient-to-t from-background/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                {/* Decorative circle */}
                <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full bg-foreground/5 group-hover:scale-125 transition-transform duration-500" />
              </motion.button>
            ))}
          </div>
        </motion.section>
      )}

      {query && filteredArtists.length > 0 && (
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="text-lg font-bold font-display text-foreground mb-3">Artists</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filteredArtists.map((a) => <ArtistCard key={a.id} artist={a} />)}
          </div>
        </motion.section>
      )}

      {query && filteredAlbums.length > 0 && (
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <h2 className="text-lg font-bold font-display text-foreground mb-3">Albums</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filteredAlbums.map((album) => (
              <Link key={album.id} to={`/album/${album.id}`}>
                <motion.div whileHover={{ y: -4 }} className="glass rounded-xl p-3 cursor-pointer hover:ring-1 hover:ring-primary/20 transition-all">
                  <div className="aspect-square rounded-lg overflow-hidden mb-3 shadow-lg">
                    <img src={album.coverUrl} alt={album.title} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                  </div>
                  <p className="text-sm font-medium text-foreground truncate">{album.title}</p>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">{album.artistName}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.section>
      )}

      {query && filteredPlaylists.length > 0 && (
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="text-lg font-bold font-display text-foreground mb-3">Playlists</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredPlaylists.map((pl) => <PlaylistCard key={pl.id} playlist={pl} />)}
          </div>
        </motion.section>
      )}

      {(query || selectedGenre !== "All") && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-lg font-bold font-display text-foreground">Songs</h2>
            {selectedGenre !== "All" && (
              <button onClick={() => setSelectedGenre("All")} className="text-xs text-primary hover:underline">Clear filter</button>
            )}
          </div>
          <div className="flex gap-2 mb-4 overflow-x-auto scrollbar-hidden pb-1">
            {genres.map((g) => (
              <motion.button
                key={g}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedGenre(g)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  selectedGenre === g ? "gradient-primary text-primary-foreground shadow-md" : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {g}
              </motion.button>
            ))}
          </div>
          <div className="space-y-0.5 relative">
            {isLoading && (
              <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-center py-20 rounded-xl">
                <Loader2 className="animate-spin text-primary" size={32} />
              </div>
            )}
            {filtered.map((song: any, i: number) => {
              const mappedSong = {
                ...song,
                coverUrl: song.cover_image_path || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
                audioUrl: song.file_path,
                album: song.album || "Unknown Album"
              };
              return <SongRow key={song.id} song={mappedSong} index={i} queue={filtered.map((s: any) => ({ ...s, coverUrl: s.cover_image_path, audioUrl: s.file_path }))} />;
            })}
            {!isLoading && filtered.length === 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-muted-foreground text-sm py-12 text-center"
              >
                No songs found — try a different search
              </motion.p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
