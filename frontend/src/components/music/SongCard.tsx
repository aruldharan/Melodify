import { Song } from "@/data/mockData";
import { usePlayer } from "@/context/PlayerContext";
import { Play, Pause } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useRef, useState } from "react";

interface SongCardProps {
  song: Song;
  queue?: Song[];
}

export default function SongCard({ song, queue }: SongCardProps) {
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer();
  const isActive = currentSong?.id === song.id;
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handlePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isActive) togglePlay();
    else playSong(song, queue);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: y * -8, y: x * 8 });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <Link to={`/song/${song.id}`}>
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={{ rotateX: tilt.x, rotateY: tilt.y }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        style={{ perspective: 800, transformStyle: "preserve-3d" }}
        className="group glass rounded-xl p-3 cursor-pointer hover:ring-1 hover:ring-primary/20 transition-all"
      >
        <div className="relative aspect-square rounded-lg overflow-hidden mb-3 shadow-lg">
          <img
            src={song.coverUrl}
            alt={song.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          {/* Play button */}
          <motion.div
            initial={false}
            animate={{ opacity: 0, y: 8, scale: 0.8 }}
            whileHover={{ opacity: 1, y: 0, scale: 1 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="opacity-0 group-hover:opacity-100 transition-all duration-300">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handlePlay}
                className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center glow-primary shadow-2xl"
              >
                {isActive && isPlaying ? (
                  <Pause size={20} className="text-primary-foreground" />
                ) : (
                  <Play size={20} className="text-primary-foreground ml-0.5" fill="currentColor" />
                )}
              </motion.button>
            </div>
          </motion.div>
          {/* Active indicator */}
          {isActive && (
            <div className="absolute bottom-2 left-2 flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={isPlaying ? { height: [4, 12, 4] } : { height: 4 }}
                  transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.15 }}
                  className="w-[3px] rounded-full bg-primary"
                />
              ))}
            </div>
          )}
        </div>
        <p className={`text-sm font-semibold truncate ${isActive ? "text-primary" : "text-foreground"}`}>{song.title}</p>
        <p className="text-xs text-muted-foreground truncate mt-0.5">{song.artist}</p>
      </motion.div>
    </Link>
  );
}
