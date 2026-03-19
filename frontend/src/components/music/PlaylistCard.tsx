import { Playlist } from "@/data/mockData";
import { useNavigate } from "react-router-dom";
import { Play, Music2 } from "lucide-react";
import { motion } from "framer-motion";

interface PlaylistCardProps {
  playlist: Playlist;
}

export default function PlaylistCard({ playlist }: PlaylistCardProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => navigate(`/playlist/${playlist.id}`)}
      className="group glass rounded-xl p-3 cursor-pointer hover:ring-1 hover:ring-primary/20 transition-all"
    >
      <div className="relative aspect-square rounded-lg overflow-hidden mb-3 shadow-lg">
        <img
          src={playlist.coverUrl}
          alt={playlist.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Song count badge */}
        <div className="absolute top-2 left-2 flex items-center gap-1 bg-background/60 backdrop-blur-sm rounded-full px-2 py-0.5">
          <Music2 size={10} className="text-muted-foreground" />
          <span className="text-[10px] text-muted-foreground font-medium">{playlist.songs.length}</span>
        </div>

        {/* Play button */}
        <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-y-0 translate-y-3">
          <motion.div whileHover={{ scale: 1.1 }} className="w-11 h-11 rounded-full gradient-primary flex items-center justify-center glow-primary shadow-2xl">
            <Play size={18} className="text-primary-foreground ml-0.5" fill="currentColor" />
          </motion.div>
        </div>
      </div>
      <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">{playlist.name}</p>
      <p className="text-xs text-muted-foreground truncate mt-0.5 line-clamp-2">{playlist.description}</p>
    </motion.div>
  );
}
