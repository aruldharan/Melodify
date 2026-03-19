import { useParams, Link } from "react-router-dom";
import { albums, songs, artists } from "@/data/mockData";
import { usePlayer } from "@/context/PlayerContext";
import SongRow from "@/components/music/SongRow";
import ShareButton from "@/components/music/ShareButton";
import { Play, Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function AlbumPage() {
  const { id } = useParams();
  const { playSong } = usePlayer();
  const album = albums.find((a) => a.id === id);

  if (!album) return <div className="p-6 text-muted-foreground">Album not found</div>;

  const albumSongs = album.songs.map((sid) => songs.find((s) => s.id === sid)!).filter(Boolean);
  const artist = artists.find((a) => a.id === album.artistId);
  const totalDuration = albumSongs.reduce((acc, s) => acc + s.duration, 0);

  return (
    <div>
      <div className="relative p-6 md:p-8 flex items-end gap-6">
        <div className="absolute inset-0 bg-gradient-to-b from-muted/40 to-background" />
        <motion.img
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          src={album.coverUrl}
          alt={album.title}
          className="relative w-40 h-40 md:w-52 md:h-52 rounded-xl object-cover shadow-2xl"
        />
        <div className="relative z-10">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Album</p>
          <h1 className="text-3xl md:text-5xl font-bold font-display text-foreground mb-2">{album.title}</h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {artist && (
              <Link to={`/artist/${artist.id}`} className="hover:text-foreground hover:underline transition-colors">
                {artist.name}
              </Link>
            )}
            <span>•</span>
            <span>{album.year}</span>
            <span>•</span>
            <span>{albumSongs.length} songs, {Math.floor(totalDuration / 60)} min</span>
          </div>
          <span className="inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] bg-muted text-muted-foreground">{album.genre}</span>
        </div>
      </div>

      <div className="px-6 py-4 flex items-center gap-4">
        <button
          onClick={() => albumSongs.length > 0 && playSong(albumSongs[0], albumSongs)}
          className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center hover:scale-105 transition-transform glow-primary"
        >
          <Play size={22} className="text-primary-foreground ml-0.5" />
        </button>
        <ShareButton title={album.title} type="album" id={album.id} size={20} />
      </div>

      <div className="px-6">
        <div className="flex items-center gap-4 px-4 py-2 text-xs text-muted-foreground border-b border-border/50">
          <span className="w-8 text-center">#</span>
          <span className="w-10" />
          <span className="flex-1">Title</span>
          <Clock size={14} className="w-12" />
        </div>
        <div className="space-y-0.5 mt-1">
          {albumSongs.map((song, i) => (
            <SongRow key={song.id} song={song} index={i} queue={albumSongs} showAlbum={false} />
          ))}
        </div>
      </div>
    </div>
  );
}
