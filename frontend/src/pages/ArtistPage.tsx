import { useParams, Link } from "react-router-dom";
import { artists, songs, albums, formatPlays } from "@/data/mockData";
import { usePlayer } from "@/context/PlayerContext";
import { useAuth } from "@/context/AuthContext";
import SongRow from "@/components/music/SongRow";
import ShareButton from "@/components/music/ShareButton";
import { Play, UserPlus, UserCheck, Shuffle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export default function ArtistPage() {
  const { id } = useParams();
  const { playSong } = usePlayer();
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const artist = artists.find((a) => a.id === id);
  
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

  const isFollowing = followedIds.includes(id || '');

  const followMutation = useMutation({
    mutationFn: async () => {
      const res = await apiFetch(`/api/artists/${id}/follow`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json'
        }
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['followed-artists'] });
    }
  });

  if (!artist) return <div className="p-6 text-muted-foreground">Artist not found</div>;

  const artistSongs = songs.filter((s) => s.artistId === id);
  const artistAlbums = albums.filter((a) => a.artistId === id);
  const relatedArtists = artists.filter((a) => a.id !== id && a.genres.some((g) => artist.genres.includes(g)));

  return (
    <div>
      {/* Artist hero */}
      <div className="relative h-52 sm:h-64 md:h-80 overflow-hidden">
        <img src={artist.imageUrl} alt={artist.name} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/50 to-background" />
        <div className="relative z-10 flex flex-col justify-end h-full p-4 sm:p-6 md:p-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-[10px] sm:text-xs text-muted-foreground mb-1 uppercase tracking-widest">Artist</p>
            <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold font-display text-foreground">{artist.name}</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1 sm:mt-2">{formatPlays(artist.followers)} followers</p>
          </motion.div>
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-6 sm:space-y-8">
        {/* Actions — responsive */}
        <div className="flex items-center gap-3 flex-wrap">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => artistSongs.length > 0 && playSong(artistSongs[0], artistSongs)}
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full gradient-primary flex items-center justify-center hover:scale-105 transition-transform glow-primary"
          >
            <Play size={20} className="text-primary-foreground ml-0.5" />
          </motion.button>
          <button className="w-10 h-10 rounded-full bg-muted/30 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
            <Shuffle size={18} />
          </button>
          <button
            onClick={() => session && followMutation.mutate()}
            disabled={followMutation.isPending}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors flex items-center gap-2 ${
              isFollowing ? "border-primary text-primary" : "border-border text-foreground hover:border-foreground"
            }`}
          >
            {followMutation.isPending ? (
              <Loader2 size={14} className="animate-spin" />
            ) : isFollowing ? (
              <UserCheck size={14} />
            ) : (
              <UserPlus size={14} />
            )}
            {isFollowing ? "Following" : "Follow"}
          </button>
          <ShareButton title={artist.name} type="artist" id={artist.id} size={18} />
        </div>

        {/* Popular songs */}
        <section>
          <h2 className="text-base sm:text-lg font-bold font-display text-foreground mb-3">Popular</h2>
          <div className="space-y-0.5">
            {artistSongs.map((song, i) => (
              <SongRow key={song.id} song={song} index={i} queue={artistSongs} showAlbum={false} />
            ))}
          </div>
        </section>

        {/* Albums */}
        {artistAlbums.length > 0 && (
          <section>
            <h2 className="text-base sm:text-lg font-bold font-display text-foreground mb-3">Albums</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {artistAlbums.map((album) => (
                <Link key={album.id} to={`/album/${album.id}`}>
                  <motion.div whileHover={{ y: -4, scale: 1.02 }} className="glass rounded-xl p-3 cursor-pointer transition-all hover:ring-1 hover:ring-primary/20">
                    <img src={album.coverUrl} alt={album.title} className="w-full aspect-square rounded-lg object-cover mb-2 shadow-md" />
                    <p className="text-sm font-semibold text-foreground truncate">{album.title}</p>
                    <p className="text-xs text-muted-foreground">{album.year} • {album.genre}</p>
                  </motion.div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Related artists */}
        {relatedArtists.length > 0 && (
          <section>
            <h2 className="text-base sm:text-lg font-bold font-display text-foreground mb-3">Fans Also Like</h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
              {relatedArtists.map((a) => (
                <Link key={a.id} to={`/artist/${a.id}`}>
                  <motion.div whileHover={{ y: -4 }} className="flex flex-col items-center p-2 sm:p-3 cursor-pointer">
                    <img src={a.imageUrl} alt={a.name} className="w-full aspect-square rounded-full object-cover mb-2 shadow-lg" />
                    <p className="text-xs sm:text-sm font-medium text-foreground truncate text-center w-full">{a.name}</p>
                    <p className="text-[10px] sm:text-xs text-muted-foreground">Artist</p>
                  </motion.div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* About */}
        <section>
          <h2 className="text-base sm:text-lg font-bold font-display text-foreground mb-2">About</h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-lg leading-relaxed">{artist.bio}</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {artist.genres.map((g) => (
              <span key={g} className="px-2.5 py-1 rounded-full text-[10px] sm:text-xs glass text-muted-foreground">{g}</span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
