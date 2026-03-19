import { useState, useEffect, useCallback } from "react";
import { Song } from "@/data/mockData";

const DB_NAME = "melodify-offline";
const DB_VERSION = 1;
const SONGS_STORE = "downloaded-songs";
const AUDIO_STORE = "audio-blobs";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(SONGS_STORE)) {
        db.createObjectStore(SONGS_STORE, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(AUDIO_STORE)) {
        db.createObjectStore(AUDIO_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export interface DownloadedSong extends Song {
  downloadedAt: number;
  offlineAudioUrl?: string;
}

export interface DownloadProgress {
  songId: string;
  progress: number; // 0-100
}

export function useDownloadManager() {
  const [downloadedSongs, setDownloadedSongs] = useState<DownloadedSong[]>([]);
  const [downloading, setDownloading] = useState<DownloadProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load downloaded songs on mount
  useEffect(() => {
    loadDownloadedSongs();
  }, []);

  const loadDownloadedSongs = async () => {
    try {
      const db = await openDB();
      const tx = db.transaction(SONGS_STORE, "readonly");
      const store = tx.objectStore(SONGS_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        setDownloadedSongs(req.result || []);
        setIsLoading(false);
      };
      req.onerror = () => setIsLoading(false);
    } catch {
      setIsLoading(false);
    }
  };

  const isDownloaded = useCallback(
    (songId: string) => downloadedSongs.some((s) => s.id === songId),
    [downloadedSongs]
  );

  const isDownloading = useCallback(
    (songId: string) => downloading.some((d) => d.songId === songId),
    [downloading]
  );

  const getProgress = useCallback(
    (songId: string) => downloading.find((d) => d.songId === songId)?.progress ?? 0,
    [downloading]
  );

  const downloadSong = useCallback(async (song: Song) => {
    if (!song.audioUrl) return;

    setDownloading((prev) => [...prev, { songId: song.id, progress: 0 }]);

    try {
      // Fetch the audio file
      const response = await fetch(song.audioUrl);
      const reader = response.body?.getReader();
      const contentLength = +(response.headers.get("Content-Length") || 0);

      let receivedLength = 0;
      const chunks: Uint8Array[] = [];

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          receivedLength += value.length;
          const progress = contentLength ? Math.round((receivedLength / contentLength) * 100) : 50;
          setDownloading((prev) =>
            prev.map((d) => (d.songId === song.id ? { ...d, progress } : d))
          );
        }
      }

      const blob = new Blob(chunks as BlobPart[], { type: "audio/mpeg" });
      const db = await openDB();

      // Store audio blob
      const audioTx = db.transaction(AUDIO_STORE, "readwrite");
      audioTx.objectStore(AUDIO_STORE).put({ id: song.id, blob });

      // Store song metadata
      const songData: DownloadedSong = {
        ...song,
        downloadedAt: Date.now(),
      };
      const songTx = db.transaction(SONGS_STORE, "readwrite");
      songTx.objectStore(SONGS_STORE).put(songData);

      setDownloadedSongs((prev) => [...prev.filter((s) => s.id !== song.id), songData]);
      setDownloading((prev) => prev.filter((d) => d.songId !== song.id));
    } catch (err) {
      console.error("Download failed:", err);
      setDownloading((prev) => prev.filter((d) => d.songId !== song.id));
    }
  }, []);

  const removeSong = useCallback(async (songId: string) => {
    try {
      const db = await openDB();
      const audioTx = db.transaction(AUDIO_STORE, "readwrite");
      audioTx.objectStore(AUDIO_STORE).delete(songId);
      const songTx = db.transaction(SONGS_STORE, "readwrite");
      songTx.objectStore(SONGS_STORE).delete(songId);
      setDownloadedSongs((prev) => prev.filter((s) => s.id !== songId));
    } catch (err) {
      console.error("Remove failed:", err);
    }
  }, []);

  const getOfflineAudioUrl = useCallback(async (songId: string): Promise<string | null> => {
    try {
      const db = await openDB();
      return new Promise((resolve) => {
        const tx = db.transaction(AUDIO_STORE, "readonly");
        const req = tx.objectStore(AUDIO_STORE).get(songId);
        req.onsuccess = () => {
          if (req.result?.blob) {
            resolve(URL.createObjectURL(req.result.blob));
          } else {
            resolve(null);
          }
        };
        req.onerror = () => resolve(null);
      });
    } catch {
      return null;
    }
  }, []);

  const getStorageUsage = useCallback(async () => {
    if ("storage" in navigator && "estimate" in navigator.storage) {
      const est = await navigator.storage.estimate();
      return { used: est.usage || 0, total: est.quota || 0 };
    }
    return { used: 0, total: 0 };
  }, []);

  return {
    downloadedSongs,
    downloading,
    isLoading,
    isDownloaded,
    isDownloading,
    getProgress,
    downloadSong,
    removeSong,
    getOfflineAudioUrl,
    getStorageUsage,
  };
}
