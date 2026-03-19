import { Artist, formatPlays } from "@/data/mockData";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Play } from "lucide-react";

interface ArtistCardProps {
  artist: Artist;
}

export default function ArtistCard({ artist }: ArtistCardProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => navigate(`/artist/${artist.id}`)}
      className="group glass rounded-xl p-3 cursor-pointer hover:ring-1 hover:ring-primary/20 transition-all text-center"
    >
      <div className="relative w-full aspect-square rounded-full overflow-hidden mb-3 mx-auto shadow-lg ring-2 ring-transparent group-hover:ring-primary/30 transition-all duration-500">
        <img
          src={artist.imageUrl}
          alt={artist.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        {/* Play overlay */}
        <div className="absolute inset-0 rounded-full bg-background/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            whileHover={{ scale: 1 }}
            className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center glow-primary shadow-xl opacity-0 group-hover:opacity-100 transition-all duration-300"
          >
            <Play size={16} className="text-primary-foreground ml-0.5" fill="currentColor" />
          </motion.div>
        </div>
        {/* Hover glow ring */}
        <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ boxShadow: "inset 0 0 40px hsl(var(--primary) / 0.2)" }} />
      </div>
      <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">{artist.name}</p>
      <p className="text-[11px] text-muted-foreground mt-0.5">{formatPlays(artist.followers)} followers</p>
    </motion.div>
  );
}
