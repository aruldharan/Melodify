import { usePlayer } from "@/context/PlayerContext";
import { getLyricsForSong } from "@/data/lyricsData";
import { motion, AnimatePresence } from "framer-motion";
import { X, GripVertical } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function FloatingLyrics() {
  const { currentSong, currentTime, isLyricsOpen, toggleLyrics } = usePlayer();
  const [position, setPosition] = useState({ x: window.innerWidth - 320, y: 100 });
  const lyrics = currentSong ? getLyricsForSong(currentSong.id) : [];
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeIndex = lyrics.findIndex((l, i) => {
    const nextLine = lyrics[i + 1];
    return currentTime >= l.time && (!nextLine || currentTime < nextLine.time);
  });

  useEffect(() => {
    if (scrollRef.current && activeIndex !== -1) {
      const activeLine = scrollRef.current.children[activeIndex] as HTMLElement;
      if (activeLine) {
        scrollRef.current.scrollTo({
          top: activeLine.offsetTop - scrollRef.current.offsetHeight / 2 + activeLine.offsetHeight / 2,
          behavior: "smooth",
        });
      }
    }
  }, [activeIndex]);

  if (!isLyricsOpen || !currentSong) return null;

  return (
    <AnimatePresence>
      <motion.div
        drag
        dragMomentum={false}
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="fixed z-[100] w-72 sm:w-80 h-[400px] bg-background/80 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        style={{ left: position.x, top: position.y }}
        onDragEnd={(_, info) => setPosition(prev => ({ x: prev.x + info.offset.x, y: prev.y + info.offset.y }))}
      >
        <div className="flex items-center justify-between p-3 border-b border-border/30 bg-muted/20">
          <div className="flex items-center gap-2">
            <GripVertical size={16} className="text-muted-foreground cursor-grab active:cursor-grabbing" />
            <p className="text-xs font-bold font-display truncate w-40">{currentSong.title}</p>
          </div>
          <button onClick={toggleLyrics} className="p-1 hover:bg-muted rounded-full transition-colors">
            <X size={16} className="text-muted-foreground" />
          </button>
        </div>

        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-none mask-fade-edges"
        >
          {lyrics.length > 0 ? (
            lyrics.map((line, i) => (
              <p
                key={i}
                className={`text-sm transition-all duration-300 ${
                  i === activeIndex 
                    ? "text-primary font-bold scale-105" 
                    : "text-muted-foreground/60"
                }`}
              >
                {line.text}
              </p>
            ))
          ) : (
            <p className="text-center text-muted-foreground text-sm mt-20">No lyrics available</p>
          )}
        </div>
        
        {/* Glow effect at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-background/40 to-transparent pointer-events-none" />
      </motion.div>
    </AnimatePresence>
  );
}
