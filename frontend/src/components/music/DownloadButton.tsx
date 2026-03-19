import { Download, Check, Loader2 } from "lucide-react";
import { Song } from "@/data/mockData";
import { useDownloadManager } from "@/hooks/useDownloadManager";
import { motion } from "framer-motion";

interface DownloadButtonProps {
  song: Song;
  size?: number;
  className?: string;
}

export default function DownloadButton({ song, size = 18, className = "" }: DownloadButtonProps) {
  const { isDownloaded, isDownloading, getProgress, downloadSong, removeSong } = useDownloadManager();

  const downloaded = isDownloaded(song.id);
  const downloading = isDownloading(song.id);
  const progress = getProgress(song.id);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (downloaded) {
      removeSong(song.id);
    } else if (!downloading) {
      downloadSong(song);
    }
  };

  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={handleClick}
      className={`relative p-1.5 rounded-full transition-all ${
        downloaded
          ? "text-primary bg-primary/10"
          : downloading
          ? "text-muted-foreground"
          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
      } ${className}`}
      title={downloaded ? "Remove download" : downloading ? `Downloading ${progress}%` : "Download for offline"}
    >
      {downloading ? (
        <div className="relative">
          <Loader2 size={size} className="animate-spin" />
          <span className="absolute inset-0 flex items-center justify-center text-[8px] font-bold">
            {progress}
          </span>
        </div>
      ) : downloaded ? (
        <Check size={size} />
      ) : (
        <Download size={size} />
      )}
    </motion.button>
  );
}
