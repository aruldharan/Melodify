import { playlists, songs, artists } from "@/data/mockData";
import { usePlayer } from "@/context/PlayerContext";
import { useAuth } from "@/context/AuthContext";
import PlaylistCard from "@/components/music/PlaylistCard";
import ArtistCard from "@/components/music/ArtistCard";
import SongRow from "@/components/music/SongRow";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, Plus, Trash2, Edit2, Music, Library, Sparkles, Loader2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function LibraryPage() {
  const { likedSongs, customPlaylists, createPlaylist, deletePlaylist, renamePlaylist } = usePlayer();
  const { session } = useAuth();
  
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const { data: followedIds = [] } = useQuery({
    queryKey: ['followed-artists', session?.user?.id],
    queryFn: async () => {
      const res = await apiFetch('/api/artists/followed-ids', {
        headers: { 'Authorization': `Bearer ${session?.access_token}` }
      });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!session
  });

  const { data: backendLiked = [] } = useQuery({
    queryKey: ['liked-songs-full', session?.user?.id],
    queryFn: async () => {
      const res = await apiFetch('/api/songs/liked', {
        headers: { 'Authorization': `Bearer ${session?.access_token}` }
      });
      if (!res.ok) return [];
      const data = await res.json();
      return data.map((s: any) => ({
        id: s.id,
        title: s.title,
        artist: s.artist,
        album: s.album || "Unknown Album",
        duration: s.duration,
        coverUrl: s.cover_image_path || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
        audioUrl: s.file_path,
        genre: s.genre || "Unknown",
        liked: true
      }));
    },
    enabled: !!session && likedSongs.size > 0
  });

  const mockLiked = songs.filter((s) => likedSongs.has(s.id));
  const liked = [...backendLiked, ...mockLiked.filter(ms => !backendLiked.some(bs => bs.id === ms.id))];
  
  const followedArtists = artists.filter(a => followedIds.includes(a.id));

  const handleCreate = () => {
    if (newName.trim()) {
      createPlaylist(newName.trim());
      setNewName("");
    }
  };

  const handleRename = (id: string) => {
    if (editName.trim()) {
      renamePlaylist(id, editName.trim());
      setEditingId(null);
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl gradient-primary flex items-center justify-center glow-primary">
          <Library size={22} className="text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-foreground">Your Library</h1>
          <p className="text-xs text-muted-foreground">Your music collection</p>
        </div>
      </motion.div>

      <Tabs defaultValue="playlists">
        <TabsList className="bg-muted/50 p-1 rounded-xl">
          <TabsTrigger value="playlists" className="rounded-lg data-[state=active]:gradient-primary data-[state=active]:text-primary-foreground transition-all">Playlists</TabsTrigger>
          <TabsTrigger value="myplaylists" className="rounded-lg data-[state=active]:gradient-primary data-[state=active]:text-primary-foreground transition-all">My Playlists</TabsTrigger>
          <TabsTrigger value="liked" className="rounded-lg data-[state=active]:gradient-primary data-[state=active]:text-primary-foreground transition-all">
            Liked <span className="ml-1 text-[10px] opacity-70">({liked.length})</span>
          </TabsTrigger>
          <TabsTrigger value="artists" className="rounded-lg data-[state=active]:gradient-primary data-[state=active]:text-primary-foreground transition-all">
            Artists <span className="ml-1 text-[10px] opacity-70">({followedArtists.length})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="playlists" className="mt-5">
          <motion.div variants={{ show: { transition: { staggerChildren: 0.05 } } }} initial="hidden" animate="show" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {playlists.map((pl) => (
              <motion.div key={pl.id} variants={fadeUp}>
                <PlaylistCard playlist={pl} />
              </motion.div>
            ))}
          </motion.div>
        </TabsContent>

        <TabsContent value="myplaylists" className="mt-5 space-y-4">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-2">
            <input
              type="text"
              placeholder="New playlist name..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              className="flex-1 bg-muted rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleCreate}
              className="px-5 py-2.5 rounded-xl gradient-primary text-primary-foreground text-sm font-medium hover:scale-105 transition-transform flex items-center gap-1.5 glow-primary"
            >
              <Plus size={16} /> Create
            </motion.button>
          </motion.div>

          <AnimatePresence>
            {customPlaylists.length === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-12 text-center">
                <Sparkles size={32} className="mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-muted-foreground text-sm">No custom playlists yet. Create one above!</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-2">
            {customPlaylists.map((pl, i) => (
              <motion.div
                key={pl.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="group flex items-center gap-3 p-3 rounded-xl glass hover:ring-1 hover:ring-primary/20 transition-all"
              >
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0 shadow-md">
                  <Music size={20} className="text-primary-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  {editingId === pl.id ? (
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleRename(pl.id)}
                      onBlur={() => handleRename(pl.id)}
                      autoFocus
                      className="bg-muted rounded-lg px-3 py-1.5 text-sm text-foreground outline-none w-full focus:ring-2 focus:ring-primary/50"
                    />
                  ) : (
                    <Link to={`/my-playlist/${pl.id}`}>
                      <p className="text-sm font-medium text-foreground truncate hover:text-primary transition-colors">{pl.name}</p>
                    </Link>
                  )}
                  <p className="text-xs text-muted-foreground">{pl.songs.length} songs</p>
                </div>
                <button
                  onClick={() => { setEditingId(pl.id); setEditName(pl.name); }}
                  className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground transition-all p-1.5"
                >
                  <Edit2 size={14} />
                </button>
                <button onClick={() => deletePlaylist(pl.id)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all p-1.5">
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="liked" className="mt-5">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 mb-4 p-4 rounded-2xl gradient-warm shadow-lg">
            <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
              <Heart size={24} className="text-accent-foreground" fill="currentColor" />
            </motion.div>
            <div>
              <h2 className="text-lg font-bold text-accent-foreground font-display">Liked Songs</h2>
              <p className="text-sm text-accent-foreground/80">{liked.length} songs</p>
            </div>
          </motion.div>
          <div className="space-y-0.5">
            {liked.map((song, i) => (
              <SongRow key={song.id} song={song} index={i} queue={liked} />
            ))}
            {liked.length === 0 && (
              <div className="py-12 text-center">
                <Heart size={32} className="mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-muted-foreground text-sm">No liked songs yet — tap ❤️ on any song</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="artists" className="mt-5">
          <motion.div variants={{ show: { transition: { staggerChildren: 0.05 } } }} initial="hidden" animate="show" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {followedArtists.map((a) => (
              <motion.div key={a.id} variants={fadeUp}>
                <ArtistCard artist={a} />
              </motion.div>
            ))}
          </motion.div>
          {followedArtists.length === 0 && (
            <div className="py-12 text-center">
              <Sparkles size={32} className="mx-auto text-muted-foreground/40 mb-3" />
              <p className="text-muted-foreground text-sm">No followed artists yet</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
