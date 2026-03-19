import { useAuth } from "@/context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { usePlayer } from "@/context/PlayerContext";
import { formatDuration } from "@/data/mockData";
import { motion, AnimatePresence } from "framer-motion";
import { Music, Play, Trash2, Globe, Lock, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Song } from "@/data/mockData";

export default function MySongsPage() {
  const { user, session } = useAuth();
  const { playSong } = usePlayer();

  const { data: mySongs, isLoading, refetch } = useQuery({
    queryKey: ["my-songs", user?.id],
    queryFn: async () => {
      if (!user || !session) return [];
      const response = await fetch("/api/songs/my", {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });
      if (!response.ok) throw new Error("Failed to fetch songs");
      return await response.json();
    },
    enabled: !!user && !!session,
  });

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/songs/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`
        }
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Failed to delete song");
      }
      toast({ title: "Song deleted" });
      refetch();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const handlePlay = (song: any) => {
    const asSong: Song = {
      id: song.id,
      title: song.title,
      artist: song.artist,
      artistId: "",
      album: song.album || "Unknown Album",
      albumId: "",
      duration: song.duration,
      coverUrl: song.cover_image_path || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
      audioUrl: song.file_path,
      genre: song.genre || "Unknown",
      plays: song.plays || 0,
      liked: false,
    };
    const allAsSongs = (mySongs || []).map((s: any) => ({
      id: s.id,
      title: s.title,
      artist: s.artist,
      artistId: "",
      album: s.album || "Unknown Album",
      albumId: "",
      duration: s.duration,
      coverUrl: s.cover_image_path || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
      audioUrl: s.file_path,
      genre: s.genre || "Unknown",
      plays: s.plays || 0,
      liked: false,
    }));
    playSong(asSong, allAsSongs);
  };

  if (!user) {
    return (
      <div className="p-6 text-center mt-20">
        <Music size={48} className="mx-auto text-muted-foreground/30 mb-4" />
        <p className="text-muted-foreground">Sign in to see your uploaded songs.</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">My Songs</h1>
          <p className="text-sm text-muted-foreground">{mySongs?.length || 0} uploaded songs</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-muted-foreground" size={32} />
        </div>
      ) : !mySongs?.length ? (
        <div className="text-center py-20">
          <Music size={48} className="mx-auto text-muted-foreground/20 mb-4" />
          <p className="text-muted-foreground">No uploaded songs yet.</p>
          <p className="text-sm text-muted-foreground/60 mt-1">Go to Upload to add your first song!</p>
        </div>
      ) : (
        <div className="space-y-1">
          <AnimatePresence>
            {mySongs.map((song: any, i: number) => (
              <motion.div
                key={song.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="group flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-muted/40 cursor-pointer transition-colors"
                onClick={() => handlePlay(song)}
              >
                <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-muted">
                  {song.cover_image_path ? (
                    <img src={song.cover_image_path} alt={song.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Music size={18} className="text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Play size={16} className="text-white" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{song.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{song.artist} · {song.album}</p>
                </div>
                <div className="flex items-center gap-2">
                  {song.is_public ? (
                    <Globe size={12} className="text-primary" />
                  ) : (
                    <Lock size={12} className="text-muted-foreground" />
                  )}
                  <span className="text-xs text-muted-foreground">{formatDuration(Math.floor(song.duration))}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(song.id); }}
                    className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
