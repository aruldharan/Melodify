import { Song, formatDuration, formatPlays } from "@/data/mockData";
import { usePlayer } from "@/context/PlayerContext";
import { Play, Pause, Heart, Plus, ListMusic } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import DownloadButton from "./DownloadButton";
import { motion } from "framer-motion";

interface SongRowProps {
  song: Song;
  index: number;
  queue?: Song[];
  showAlbum?: boolean;
}

export default function SongRow({ song, index, queue, showAlbum = true }: SongRowProps) {
  const { currentSong, isPlaying, playSong, togglePlay, toggleLike, likedSongs, customPlaylists, addToPlaylist } = usePlayer();
  const isActive = currentSong?.id === song.id;
  const isLiked = likedSongs.has(song.id);

  const handleClick = () => {
    if (isActive) togglePlay();
    else playSong(song, queue);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      onClick={handleClick}
      className={`group flex items-center gap-2 sm:gap-4 px-2 sm:px-4 py-2 sm:py-2.5 rounded-lg cursor-pointer transition-all ${
        isActive ? "bg-muted/80" : "hover:bg-muted/40"
      }`}
    >
      {/* Track number / play indicator */}
      <div className="w-6 sm:w-8 text-center text-xs sm:text-sm text-muted-foreground shrink-0">
        <span className="group-hover:hidden">
          {isActive && isPlaying ? (
            <div className="flex items-center justify-center gap-0.5">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-0.5 bg-primary rounded-full animate-equalizer"
                  style={{ height: "8px", animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          ) : (
            index + 1
          )}
        </span>
        <span className="hidden group-hover:block text-foreground">
          {isActive && isPlaying ? <Pause size={14} /> : <Play size={14} />}
        </span>
      </div>

      {/* Cover art */}
      <img src={song.coverUrl} alt={song.title} className="w-9 h-9 sm:w-10 sm:h-10 rounded object-cover shrink-0" />

      {/* Title & artist */}
      <div className="flex-1 min-w-0">
        <p className={`text-xs sm:text-sm font-medium truncate ${isActive ? "text-primary" : "text-foreground"}`}>
          {song.title}
        </p>
        <p className="text-[10px] sm:text-xs text-muted-foreground truncate">{song.artist}</p>
      </div>

      {/* Album — hidden on mobile */}
      {showAlbum && <p className="hidden md:block text-xs text-muted-foreground w-28 lg:w-32 truncate">{song.album}</p>}

      {/* Like button */}
      <Heart
        size={14}
        className={isLiked ? "fill-primary text-primary" : "text-muted-foreground"}
        onClick={(e) => {
          e.stopPropagation();
          toggleLike(song.id);
        }}
      />

      {/* Add to Playlist Dropdown */}
      <div onClick={(e) => e.stopPropagation()}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 p-1 text-muted-foreground hover:text-primary">
              <Plus size={14} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 glass border-primary/20">
            <DropdownMenuLabel className="font-display">Add to Playlist</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-primary/10" />
            {customPlaylists.length === 0 ? (
              <DropdownMenuItem disabled className="text-xs text-muted-foreground italic">
                No custom playlists found
              </DropdownMenuItem>
            ) : (
              customPlaylists.map((pl) => (
                <DropdownMenuItem
                  key={pl.id}
                  onClick={() => addToPlaylist(pl.id, song.id)}
                  className="flex items-center gap-2 cursor-pointer focus:bg-primary/10 focus:text-primary"
                >
                  <ListMusic size={14} />
                  <span className="truncate">{pl.name}</span>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Download */}
      <DownloadButton song={song} size={14} className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />

      {/* Duration */}
      <span className="text-[10px] sm:text-xs text-muted-foreground w-10 sm:w-12 text-right shrink-0">{formatDuration(song.duration)}</span>
    </motion.div>
  );
}
