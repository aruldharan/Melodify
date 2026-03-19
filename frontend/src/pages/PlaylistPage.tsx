import { useParams } from "react-router-dom";
import { playlists, songs } from "@/data/mockData";
import { usePlayer } from "@/context/PlayerContext";
import SongRow from "@/components/music/SongRow";
import ShareButton from "@/components/music/ShareButton";
import { Play, Clock, Shuffle } from "lucide-react";
import { motion } from "framer-motion";

export default function PlaylistPage() {
  const { id } = useParams();
  const { playSong } = usePlayer();
  const playlist = playlists.find((p) => p.id === id);

  if (!playlist) {
    return <div className="p-6 text-muted-foreground">Playlist not found</div>;
  }

  const playlistSongs = playlist.songs.map((sid) => songs.find((s) => s.id === sid)!).filter(Boolean);
  const totalDuration = playlistSongs.reduce((acc, s) => acc + s.duration, 0);
  const mins = Math.floor(totalDuration / 60);

  return (
    <div>
      {/* Header — stacked on mobile */}
      <div className="relative p-4 sm:p-6 md:p-8 flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-6">
        <div className="absolute inset-0 bg-gradient-to-b from-muted/40 to-background" />
        <motion.img
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          src={playlist.coverUrl}
          alt={playlist.name}
          className="relative w-36 h-36 sm:w-40 sm:h-40 md:w-52 md:h-52 rounded-2xl object-cover shadow-2xl shrink-0"
        />
        <div className="relative z-10 text-center sm:text-left">
          <p className="text-[10px] sm:text-xs font-medium text-muted-foreground uppercase tracking-widest mb-1">Playlist</p>
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold font-display text-foreground mb-1 sm:mb-2">{playlist.name}</h1>
          <p className="text-xs sm:text-sm text-muted-foreground">{playlist.description}</p>
          <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">
            {playlist.createdBy} • {playlistSongs.length} songs, {mins} min
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 sm:px-6 py-3 flex items-center gap-3">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => playlistSongs.length > 0 && playSong(playlistSongs[0], playlistSongs)}
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full gradient-primary flex items-center justify-center hover:scale-105 transition-transform glow-primary"
        >
          <Play size={20} className="text-primary-foreground ml-0.5" />
        </motion.button>
        <button className="w-10 h-10 rounded-full bg-muted/30 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
          <Shuffle size={18} />
        </button>
        <ShareButton title={playlist.name} type="playlist" id={playlist.id} size={18} />
      </div>

      {/* Song list header — hidden on small screens */}
      <div className="px-2 sm:px-4 md:px-6">
        <div className="hidden sm:flex items-center gap-4 px-4 py-2 text-xs text-muted-foreground border-b border-border/50">
          <span className="w-8 text-center">#</span>
          <span className="w-10" />
          <span className="flex-1">Title</span>
          <span className="hidden md:block w-32">Album</span>
          <Clock size={14} className="w-12" />
        </div>
        <div className="space-y-0.5 mt-1">
          {playlistSongs.map((song, i) => (
            <SongRow key={song.id} song={song} index={i} queue={playlistSongs} />
          ))}
        </div>
      </div>
    </div>
  );
}
