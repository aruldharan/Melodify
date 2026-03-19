import { useParams, Link, useNavigate } from "react-router-dom";
import { songs, albums, artists, formatDuration, formatPlays } from "@/data/mockData";
import { usePlayer } from "@/context/PlayerContext";
import { Play, Pause, Heart, Clock, TrendingUp, Disc, ListPlus, Mic2 } from "lucide-react";
import { motion } from "framer-motion";
import SongCard from "@/components/music/SongCard";
import ShareButton from "@/components/music/ShareButton";
import { toast } from "@/hooks/use-toast";

export default function SongDetailPage() {
  const { id } = useParams();
  const { currentSong, isPlaying, playSong, togglePlay, toggleLike, likedSongs, addToQueue } = usePlayer();
  const navigate = useNavigate();
  const song = songs.find((s) => s.id === id);

  if (!song) return <div className="p-6 text-muted-foreground">Song not found</div>;

  const album = albums.find((a) => a.id === song.albumId);
  const artist = artists.find((a) => a.id === song.artistId);
  const isActive = currentSong?.id === song.id;
  const isLiked = likedSongs.has(song.id);
  const similarSongs = songs.filter((s) => s.genre === song.genre && s.id !== song.id).slice(0, 6);

  return (
    <div>
      {/* Hero — centered on mobile, side-by-side on desktop */}
      <div className="relative p-4 sm:p-6 md:p-8 flex flex-col items-center md:flex-row md:items-end gap-4 sm:gap-6">
        <div className="absolute inset-0 overflow-hidden">
          <img src={song.coverUrl} alt="" className="w-full h-full object-cover opacity-20 blur-3xl scale-110" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 to-background" />
        </div>
        <motion.img
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          src={song.coverUrl}
          alt={song.title}
          className="relative w-40 h-40 sm:w-52 sm:h-52 md:w-64 md:h-64 rounded-2xl object-cover shadow-2xl shrink-0"
        />
        <div className="relative z-10 text-center md:text-left">
          <p className="text-[10px] sm:text-xs font-medium text-muted-foreground uppercase tracking-widest mb-1">Song</p>
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold font-display text-foreground mb-1 sm:mb-2">{song.title}</h1>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 sm:gap-3 text-xs sm:text-sm text-muted-foreground">
            {artist && (
              <Link to={`/artist/${artist.id}`} className="hover:text-foreground hover:underline">{artist.name}</Link>
            )}
            {album && (
              <>
                <span>•</span>
                <Link to={`/album/${album.id}`} className="hover:text-foreground hover:underline">{album.title}</Link>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 sm:gap-4 mt-2 sm:mt-3 text-[10px] sm:text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Clock size={12} /> {formatDuration(song.duration)}</span>
            <span className="flex items-center gap-1"><TrendingUp size={12} /> {formatPlays(song.plays)} plays</span>
            <span className="flex items-center gap-1"><Disc size={12} /> {song.genre}</span>
          </div>
        </div>
      </div>

      {/* Action buttons — touch-friendly */}
      <div className="px-4 sm:px-6 py-3 flex items-center gap-3 flex-wrap">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => isActive ? togglePlay() : playSong(song, songs)}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full gradient-primary flex items-center justify-center hover:scale-105 transition-transform glow-primary"
        >
          {isActive && isPlaying ? <Pause size={22} className="text-primary-foreground" /> : <Play size={22} className="text-primary-foreground ml-0.5" />}
        </motion.button>
        <button onClick={() => toggleLike(song.id)} className="w-10 h-10 rounded-full bg-muted/20 flex items-center justify-center">
          <Heart size={22} className={isLiked ? "fill-primary text-primary" : "text-muted-foreground hover:text-foreground"} />
        </button>
        <button
          onClick={() => {
            addToQueue(song);
            toast({ title: "Added to queue", description: `${song.title} added to queue` });
          }}
          className="w-10 h-10 rounded-full bg-muted/20 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
        >
          <ListPlus size={20} />
        </button>
        <ShareButton title={song.title} type="song" id={song.id} size={20} />
        <button
          onClick={() => {
            if (!isActive) playSong(song, songs);
            navigate("/lyrics");
          }}
          className="w-10 h-10 rounded-full bg-muted/20 flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"
          title="View Lyrics"
        >
          <Mic2 size={20} />
        </button>
      </div>

      {/* Similar songs */}
      {similarSongs.length > 0 && (
        <div className="px-4 sm:px-6 py-4">
          <h2 className="text-base sm:text-lg font-bold font-display text-foreground mb-3">Similar Songs</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
            {similarSongs.map((s) => (
              <SongCard key={s.id} song={s} queue={similarSongs} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
