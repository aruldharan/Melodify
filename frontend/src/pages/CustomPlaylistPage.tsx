import { useParams } from "react-router-dom";
import { songs } from "@/data/mockData";
import { usePlayer } from "@/context/PlayerContext";
import SongRow from "@/components/music/SongRow";
import { Play, Music, Plus, Search } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

export default function CustomPlaylistPage() {
  const { id } = useParams();
  const { customPlaylists, playSong, addToPlaylist } = usePlayer();
  const playlist = customPlaylists.find((p) => p.id === id);
  const [showAdd, setShowAdd] = useState(false);
  const [addQuery, setAddQuery] = useState("");

  if (!playlist) return <div className="p-6 text-muted-foreground">Playlist not found</div>;

  const playlistSongs = playlist.songs.map((sid) => songs.find((s) => s.id === sid)!).filter(Boolean);
  const availableSongs = songs.filter(
    (s) => !playlist.songs.includes(s.id) && (addQuery ? s.title.toLowerCase().includes(addQuery.toLowerCase()) || s.artist.toLowerCase().includes(addQuery.toLowerCase()) : true)
  );

  return (
    <div>
      <div className="relative p-6 md:p-8 flex items-end gap-6">
        <div className="absolute inset-0 bg-gradient-to-b from-muted/40 to-background" />
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative w-40 h-40 md:w-52 md:h-52 rounded-xl gradient-primary flex items-center justify-center shadow-2xl"
        >
          <Music size={64} className="text-primary-foreground" />
        </motion.div>
        <div className="relative z-10">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Playlist</p>
          <h1 className="text-3xl md:text-5xl font-bold font-display text-foreground mb-2">{playlist.name}</h1>
          <p className="text-xs text-muted-foreground">{playlistSongs.length} songs</p>
        </div>
      </div>

      <div className="px-6 py-4 flex items-center gap-4">
        <button
          onClick={() => playlistSongs.length > 0 && playSong(playlistSongs[0], playlistSongs)}
          className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center hover:scale-105 transition-transform glow-primary"
        >
          <Play size={22} className="text-primary-foreground ml-0.5" />
        </button>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 rounded-lg bg-muted text-foreground text-sm font-medium hover:bg-muted/80 flex items-center gap-1"
        >
          <Plus size={16} /> Add Songs
        </button>
      </div>

      {showAdd && (
        <div className="px-6 pb-4 space-y-3">
          <div className="relative max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search songs to add..."
              value={addQuery}
              onChange={(e) => setAddQuery(e.target.value)}
              className="w-full bg-muted rounded-lg pl-9 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="max-h-60 overflow-y-auto space-y-1 scrollbar-hidden">
            {availableSongs.slice(0, 10).map((song) => (
              <div key={song.id} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted/60 transition-colors">
                <img src={song.coverUrl} alt={song.title} className="w-8 h-8 rounded object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{song.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{song.artist}</p>
                </div>
                <button onClick={() => addToPlaylist(playlist.id, song.id)} className="px-2 py-1 rounded text-xs gradient-primary text-primary-foreground">
                  Add
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="px-6 space-y-0.5">
        {playlistSongs.map((song, i) => (
          <SongRow key={song.id} song={song} index={i} queue={playlistSongs} />
        ))}
        {playlistSongs.length === 0 && (
          <p className="text-muted-foreground text-sm py-12 text-center">No songs yet. Click "Add Songs" to get started!</p>
        )}
      </div>
    </div>
  );
}
