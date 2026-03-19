import { useDownloadManager } from "@/hooks/useDownloadManager";
import { usePlayer } from "@/context/PlayerContext";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Trash2, Play, HardDrive, Wifi, WifiOff, Music2 } from "lucide-react";
import { useState, useEffect } from "react";
import { songs as allSongs } from "@/data/mockData";
const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
};

export default function DownloadsPage() {
  const { downloadedSongs, removeSong, isLoading, downloadSong, isDownloading, getProgress, getStorageUsage } = useDownloadManager();
  const { playSong } = usePlayer();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [storage, setStorage] = useState({ used: 0, total: 0 });

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  useEffect(() => {
    getStorageUsage().then(setStorage);
  }, [downloadedSongs, getStorageUsage]);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  // Suggest songs to download
  const notDownloaded = allSongs.filter((s) => !downloadedSongs.some((d) => d.id === s.id)).slice(0, 6);

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground flex items-center gap-2">
            <Download className="text-primary" size={24} />
            Downloads
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Listen offline, anytime</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/50 text-xs">
          {isOnline ? (
            <><Wifi size={14} className="text-green-500" /> Online</>
          ) : (
            <><WifiOff size={14} className="text-destructive" /> Offline</>
          )}
        </div>
      </div>

      {/* Storage info */}
      <div className="bg-card border border-border/30 rounded-2xl p-4">
        <div className="flex items-center gap-3 mb-2">
          <HardDrive size={18} className="text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Storage</span>
          <span className="text-xs text-muted-foreground ml-auto">
            {formatBytes(storage.used)} / {formatBytes(storage.total)}
          </span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all"
            style={{ width: `${storage.total ? (storage.used / storage.total) * 100 : 0}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-1">{downloadedSongs.length} songs downloaded</p>
      </div>

      {/* Downloaded songs */}
      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : downloadedSongs.length === 0 ? (
        <div className="text-center py-16 space-y-4">
          <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mx-auto">
            <Download size={32} className="text-muted-foreground" />
          </div>
          <div>
            <p className="text-lg font-semibold text-foreground">No downloads yet</p>
            <p className="text-sm text-muted-foreground">Download songs to listen offline</p>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <h2 className="text-lg font-bold font-display text-foreground mb-3">Your Downloads</h2>
          <AnimatePresence>
            {downloadedSongs.map((song, i) => (
              <motion.div
                key={song.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border/20 hover:bg-muted/40 transition-all group"
              >
                <button
                  onClick={() => playSong(song, downloadedSongs)}
                  className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 group/play"
                >
                  <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/play:opacity-100 transition-opacity">
                    <Play size={18} className="text-white" fill="white" />
                  </div>
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{song.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{song.artist} · {formatTime(song.duration)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">
                    {new Date(song.downloadedAt).toLocaleDateString()}
                  </span>
                  <button
                    onClick={() => removeSong(song.id)}
                    className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Suggested downloads */}
      {notDownloaded.length > 0 && (
        <section>
          <h2 className="text-lg font-bold font-display text-foreground mb-3">Suggested Downloads</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {notDownloaded.map((song) => {
              const progress = getProgress(song.id);
              const downloading = isDownloading(song.id);
              return (
                <motion.div
                  key={song.id}
                  whileHover={{ scale: 1.02 }}
                  className="bg-card border border-border/20 rounded-xl p-3 space-y-2"
                >
                  <div className="relative aspect-square rounded-lg overflow-hidden">
                    <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
                  </div>
                  <p className="text-xs font-medium text-foreground truncate">{song.title}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{song.artist}</p>
                  <button
                    onClick={() => downloadSong(song)}
                    disabled={downloading}
                    className="w-full flex items-center justify-center gap-1.5 text-xs font-medium py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-all disabled:opacity-50"
                  >
                    {downloading ? (
                      <>
                        <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        {progress}%
                      </>
                    ) : (
                      <>
                        <Download size={12} /> Download
                      </>
                    )}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
