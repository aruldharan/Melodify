import { songs } from "@/data/mockData";
import { usePlayer } from "@/context/PlayerContext";
import { useAuth } from "@/context/AuthContext";
import SongRow from "@/components/music/SongRow";
import { Heart, Play, Shuffle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export default function LikedSongsPage() {
  const { likedSongs, playSong } = usePlayer();
  const { session } = useAuth();
  
  const { data: backendLiked = [], isLoading } = useQuery({
    queryKey: ['liked-songs-full', session?.user?.id],
    queryFn: async () => {
      const res = await apiFetch('/api/songs/liked', {
        headers: { 'Authorization': `Bearer ${session?.access_token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch liked songs');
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

  // Combine with mock data if its ID is in likedSongs (for demo purposes)
  const mockLiked = songs.filter((s) => likedSongs.has(s.id));
  const liked = [...backendLiked, ...mockLiked.filter(ms => !backendLiked.some(bs => bs.id === ms.id))];

  return (
    <div>
      {/* Header — stacked on mobile, side-by-side on desktop */}
      <div className="p-4 sm:p-6 md:p-8 flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-6">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-32 h-32 sm:w-40 sm:h-40 md:w-52 md:h-52 rounded-2xl gradient-warm flex items-center justify-center shadow-2xl glow-accent shrink-0"
        >
          <Heart size={48} className="text-accent-foreground sm:w-16 sm:h-16" />
        </motion.div>
        <div className="text-center sm:text-left">
          <p className="text-[10px] sm:text-xs font-medium text-muted-foreground uppercase tracking-widest mb-1">Playlist</p>
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold font-display text-foreground">Liked Songs</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1 sm:mt-2">{liked.length} songs</p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="px-4 sm:px-6 py-3 flex items-center gap-3">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => liked.length > 0 && playSong(liked[0], liked)}
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full gradient-primary flex items-center justify-center hover:scale-105 transition-transform glow-primary"
        >
          <Play size={20} className="text-primary-foreground ml-0.5" />
        </motion.button>
        <button className="w-10 h-10 rounded-full bg-muted/30 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
          <Shuffle size={18} />
        </button>
      </div>

      {/* Song list */}
      <div className="px-2 sm:px-4 md:px-6 space-y-0.5 pb-4">
        {liked.map((song, i) => (
          <SongRow key={song.id} song={song} index={i} queue={liked} />
        ))}
        {liked.length === 0 && (
          <div className="text-center py-16">
            <Heart size={48} className="mx-auto text-muted-foreground/20 mb-3" />
            <p className="text-muted-foreground text-sm">Songs you like will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}
