import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";
import { Song, songs as allSongs } from "@/data/mockData";
import { useAuth } from "./AuthContext";
import { apiFetch } from "../lib/api";
import { getDominantColor } from "../lib/color-utils";

interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  queue: Song[];
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffled: boolean;
  repeatMode: "off" | "all" | "one";
  playbackSpeed: number;
  sleepTimer: number | null;
  isFullPlayer: boolean;
  recentlyPlayed: Song[];
  eqGains: number[];
  isBuffering: boolean;
  isLyricsOpen: boolean;
  stereoBalance: number;
  crossfadeDur: number;
  isMiniPlayer: boolean;
  reverbLevel: number; // 0 to 1
  isSidebarOpen: boolean;
}

interface PlayerContextType extends PlayerState {
  playSong: (song: Song, queue?: Song[]) => void;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seek: (time: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  toggleLike: (songId: string) => void;
  likedSongs: Set<string>;
  setPlaybackSpeed: (speed: number) => void;
  setSleepTimer: (minutes: number | null) => void;
  toggleFullPlayer: () => void;
  customPlaylists: CustomPlaylist[];
  createPlaylist: (name: string) => void;
  deletePlaylist: (id: string) => void;
  renamePlaylist: (id: string, name: string) => void;
  addToPlaylist: (playlistId: string, songId: string) => void;
  removeFromPlaylist: (playlistId: string, songId: string) => void;
  reorderPlaylist: (playlistId: string, from: number, to: number) => void;
  addToQueue: (song: Song) => void;
  removeFromQueue: (index: number) => void;
  reorderQueue: (from: number, to: number) => void;
  setQueue: (newQueue: Song[]) => void;
  updateEQBand: (index: number, gain: number) => void;
  updateStereoBalance: (balance: number) => void;
  setCrossfadeDur: (duration: number) => void;
  toggleMiniPlayer: () => void;
  toggleLyrics: () => void;
  setReverbLevel: (level: number) => void;
  setSidebarOpen: (open: boolean) => void;
  analyserNode: AnalyserNode | null;
}

export interface CustomPlaylist {
  id: string;
  name: string;
  songs: string[];
  createdAt: number;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sleepRef = useRef<NodeJS.Timeout | null>(null);

  const [state, setState] = useState<PlayerState>({
    currentSong: null,
    isPlaying: false,
    queue: [],
    currentTime: 0,
    duration: 0,
    volume: 0.7,
    isMuted: false,
    isShuffled: false,
    repeatMode: "off",
    playbackSpeed: 1,
    sleepTimer: null,
    isFullPlayer: false,
    recentlyPlayed: JSON.parse(localStorage.getItem('melodify_recently_played') || '[]'),
    eqGains: JSON.parse(localStorage.getItem('melodify_eq_gains') || '[0,0,0,0,0,0,0,0]'),
    isBuffering: false,
    isLyricsOpen: false,
    stereoBalance: JSON.parse(localStorage.getItem('melodify_stereo_balance') || '0'),
    crossfadeDur: JSON.parse(localStorage.getItem('melodify_crossfade_dur') || '3'),
    isMiniPlayer: false,
    reverbLevel: JSON.parse(localStorage.getItem('melodify_reverb_level') || '0'),
    isSidebarOpen: false,
  });

  const [likedSongs, setLikedSongs] = useState<Set<string>>(new Set());
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null);
  const eqNodesRef = useRef<BiquadFilterNode[]>([]);
  const pannerNodeRef = useRef<StereoPannerNode | null>(null);
  
  // Fetch liked songs from backend when user is logged in
  useEffect(() => {
    if (session) {
      apiFetch('/api/songs/liked-ids', {
        headers: { 'Authorization': `Bearer ${session.access_token}` }
      })
      .then(res => res.ok ? res.json() : [])
      .then(ids => setLikedSongs(new Set(ids)))
      .catch(err => console.error("Error fetching liked IDs:", err));
    } else {
      setLikedSongs(new Set());
    }
  }, [session]);
  const [customPlaylists, setCustomPlaylists] = useState<CustomPlaylist[]>([]);

  // Fetch playlists from backend when user is logged in
  useEffect(() => {
    if (session) {
      apiFetch('/api/playlists', {
        headers: { 'Authorization': `Bearer ${session.access_token}` }
      })
      .then(res => res.ok ? res.json() : [])
      .then(async (playlists) => {
        // For each playlist, fetch its songs
        const playlistsWithSongs = await Promise.all(playlists.map(async (p: any) => {
          const res = await apiFetch(`/api/playlists/${p.id}/songs`, {
            headers: { 'Authorization': `Bearer ${session.access_token}` }
          });
          const songs = res.ok ? await res.json() : [];
          return {
            id: p.id,
            name: p.name,
            songs: songs.map((s: any) => s.id),
            createdAt: new Date(p.created_at).getTime()
          };
        }));
        setCustomPlaylists(playlistsWithSongs);
      })
      .catch(err => console.error("Error fetching playlists:", err));
    } else {
      setCustomPlaylists([]);
    }
  }, [session]);

  // Sync recently played from backend on login
  useEffect(() => {
    if (session) {
      apiFetch('/api/songs/recent', {
        headers: { 'Authorization': `Bearer ${session.access_token}` }
      })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        const mapped = data.map((s: any) => ({
          id: s.id,
          title: s.title,
          artist: s.artist,
          album: s.album || "Unknown Album",
          duration: s.duration,
          coverUrl: s.cover_image_path || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
          audioUrl: s.file_path,
          genre: s.genre || "Unknown",
        }));
        setState(prev => ({ ...prev, recentlyPlayed: mapped }));
      })
      .catch(err => console.error("Error fetching recent history:", err));
    }
  }, [session]);

  // Initialize audio element once
  useEffect(() => {
    const initialBalance = JSON.parse(localStorage.getItem('melodify_stereo_balance') || '0');
    const audio = new Audio();
    audio.crossOrigin = "anonymous";
    audio.preload = "auto";
    audio.volume = 0.7;
    audioRef.current = audio;

    // Web Audio API setup
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      const gCtx = new AudioContextClass();
      const analyser = gCtx.createAnalyser();
      let reverbGain: GainNode | null = null;
      let dryGain: GainNode | null = null;

      try {
        const source = gCtx.createMediaElementSource(audio);
        
        // EQ setup
        const frequencies = [60, 150, 400, 1000, 2400, 6000, 10000, 15000];
        const initialGains = JSON.parse(localStorage.getItem('melodify_eq_gains') || '[0,0,0,0,0,0,0,0]');
        
        const filters = frequencies.map((freq, i) => {
          const filter = gCtx.createBiquadFilter();
          filter.type = 'peaking';
          filter.frequency.value = freq;
          filter.Q.value = 1;
          filter.gain.value = initialGains[i] || 0;
          return filter;
        });
        
        eqNodesRef.current = filters;
        setAnalyserNode(analyser);

        // Reverb setup
        const reverbNode = gCtx.createConvolver();
        reverbGain = gCtx.createGain();
        dryGain = gCtx.createGain();
        const initialReverbLevel = JSON.parse(localStorage.getItem('melodify_reverb_level') || '0');
        
        reverbGain.gain.value = initialReverbLevel;
        dryGain.gain.value = 1 - initialReverbLevel;

        const length = gCtx.sampleRate * 2;
        const impulse = gCtx.createBuffer(2, length, gCtx.sampleRate);
        for (let i = 0; i < 2; i++) {
          const channel = impulse.getChannelData(i);
          for (let j = 0; j < length; j++) {
            channel[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / length, 3);
          }
        }
        reverbNode.buffer = impulse;

        const panner = gCtx.createStereoPanner();
        panner.pan.value = initialBalance;
        pannerNodeRef.current = panner;

        // Connections
        let lastNode: AudioNode = source;
        filters.forEach(filter => {
          lastNode.connect(filter);
          lastNode = filter;
        });
        lastNode.connect(analyser);
        
        analyser.connect(dryGain);
        dryGain.connect(panner);
        analyser.connect(reverbNode);
        reverbNode.connect(reverbGain);
        reverbGain.connect(panner);
        panner.connect(gCtx.destination);
        
        (window as any)._reverbRef = { reverbGain, dryGain };
        console.log("Audio chain connected successfully.");
      } catch (err) {
        console.error("Web Audio setup failed, using safe mode (direct play):", err);
      }
      
      // Store refs to wet/dry gains for real-time updates
      (window as any)._reverbRef = { reverbGain, dryGain };

      const resume = () => {
        if (gCtx.state === 'suspended') {
          console.log("Resuming AudioContext...");
          gCtx.resume().then(() => {
            console.log("AudioContext state:", gCtx.state);
          }).catch(err => console.error("AudioContext resume failed:", err));
        }
      };

      // Add more events to trigger resume
      window.addEventListener('mousedown', resume, { once: true });
      window.addEventListener('touchstart', resume, { once: true });
      window.addEventListener('keydown', resume, { once: true });
      audio.addEventListener('canplay', resume, { once: true }); // Backup for mobile browsers

      (window as any)._audioCtx = gCtx;
      (window as any)._audioElement = audio;

      console.log("Audio infrastructure initialized.");
    }

    const onTimeUpdate = () => {
      setState((prev) => ({ ...prev, currentTime: audio.currentTime }));
    };
    const onDurationChange = () => {
      setState((prev) => ({ ...prev, duration: audio.duration || prev.currentSong?.duration || 0 }));
    };
    const onEnded = () => {
      setState((prev) => ({ ...prev, isPlaying: false }));
      // Will be handled by the effect that watches for song end
    };
    const onWaiting = () => setState((prev) => ({ ...prev, isBuffering: true }));
    const onCanPlay = () => setState((prev) => ({ ...prev, isBuffering: false }));
    const onError = (e: any) => {
      console.error("Audio Load Error:", audio.error);
      setState((prev) => ({ ...prev, isBuffering: false }));
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("durationchange", onDurationChange);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("canplay", onCanPlay);
    audio.addEventListener("error", onError);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("durationchange", onDurationChange);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("canplay", onCanPlay);
      audio.removeEventListener("error", onError);
      audio.pause();
      audio.src = "";
    };
  }, []);

  // Sync volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = state.isMuted ? 0 : state.volume;
    }
  }, [state.volume, state.isMuted]);

  // Sync playback speed
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = state.playbackSpeed;
    }
  }, [state.playbackSpeed]);

  // Handle song end → auto next
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      if (state.repeatMode === "one") {
        audio.currentTime = 0;
        audio.play().catch(err => console.error("Repeat playback error:", err));
        setState((prev) => ({ ...prev, isPlaying: true }));
      } else {
        // trigger next track
        nextTrackRef.current();
      }
    };

    audio.addEventListener("ended", handleEnded);
    return () => audio.removeEventListener("ended", handleEnded);
  }, [state.repeatMode]);

  const addToRecentlyPlayed = useCallback((song: Song) => {
    // Update local state first for immediate UI feedback
    setState((prev) => {
      const filtered = prev.recentlyPlayed.filter((s) => s.id !== song.id);
      const updated = [song, ...filtered].slice(0, 20);
      localStorage.setItem('melodify_recently_played', JSON.stringify(updated));
      return { ...prev, recentlyPlayed: updated };
    });

    // Report to backend if logged in
    if (session) {
      apiFetch(`/api/songs/${song.id}/history`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${session.access_token}` }
      }).catch(err => console.error("Error reporting playback history:", err));
    }
  }, [session]);

  const playSong = useCallback(
    (song: Song, queue?: Song[]) => {
      const audio = audioRef.current;
      if (!audio) return;

      // Set source and play
      audio.src = song.audioUrl;
      audio.currentTime = 0;
      audio.play().catch(err => console.error("PlaySong error:", err));
      
      addToRecentlyPlayed(song);
      setState((prev) => ({
        ...prev,
        currentSong: song,
        isPlaying: true,
        currentTime: 0,
        duration: song.duration,
        queue: queue || prev.queue,
      }));
    },
    [addToRecentlyPlayed]
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !state.currentSong) return;

    if (state.isPlaying) {
      audio.pause();
      setState((prev) => ({ ...prev, isPlaying: false }));
    } else {
      audio.play().catch(err => console.error("TogglePlay error:", err));
      setState((prev) => ({ ...prev, isPlaying: true }));
    }
  }, [state.isPlaying, state.currentSong]);

  const nextTrack = useCallback(() => {
    setState((prev) => {
      if (!prev.currentSong || prev.queue.length === 0) return prev;
      const idx = prev.queue.findIndex((s) => s.id === prev.currentSong!.id);
      let nextIdx: number;
      if (prev.isShuffled) {
        nextIdx = Math.floor(Math.random() * prev.queue.length);
      } else {
        nextIdx = (idx + 1) % prev.queue.length;
      }
      const nextSong = prev.queue[nextIdx];
      const audio = audioRef.current;
      if (audio) {
        audio.src = nextSong.audioUrl;
        audio.currentTime = 0;
        audio.play().catch(err => console.error("NextTrack error:", err));
      }
      
      // Trigger side effects
      setTimeout(() => addToRecentlyPlayed(nextSong), 0);
      
      return {
        ...prev,
        currentSong: nextSong,
        currentTime: 0,
        duration: nextSong.duration,
        isPlaying: true,
      };
    });
  }, [addToRecentlyPlayed]);

  // Keep a ref to nextTrack for the ended handler
  const nextTrackRef = useRef(nextTrack);
  useEffect(() => { nextTrackRef.current = nextTrack; }, [nextTrack]);

  const prevTrack = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      setState((prev) => ({ ...prev, currentTime: 0 }));
      return;
    }

    setState((prev) => {
      if (!prev.currentSong || prev.queue.length === 0) return prev;
      const idx = prev.queue.findIndex((s) => s.id === prev.currentSong!.id);
      const prevIdx = idx <= 0 ? prev.queue.length - 1 : idx - 1;
      const prevSong = prev.queue[prevIdx];
      audio.src = prevSong.audioUrl;
      audio.currentTime = 0;
      audio.play().catch(err => console.error("PrevTrack error:", err));
      
      // Trigger side effects
      setTimeout(() => addToRecentlyPlayed(prevSong), 0);
      
      return {
        ...prev,
        currentSong: prevSong,
        currentTime: 0,
        duration: prevSong.duration,
        isPlaying: true,
      };
    });
  }, [addToRecentlyPlayed]);

  const seek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = time;
    }
    setState((prev) => ({ ...prev, currentTime: time }));
  }, []);

  const setVolume = useCallback((vol: number) => {
    setState((prev) => ({ ...prev, volume: vol, isMuted: vol === 0 }));
  }, []);

  const toggleMute = useCallback(() => {
    setState((prev) => ({ ...prev, isMuted: !prev.isMuted }));
  }, []);

  const toggleShuffle = useCallback(() => {
    setState((prev) => ({ ...prev, isShuffled: !prev.isShuffled }));
  }, []);

  const cycleRepeat = useCallback(() => {
    setState((prev) => {
      const modes: ("off" | "all" | "one")[] = ["off", "all", "one"];
      const idx = modes.indexOf(prev.repeatMode);
      return { ...prev, repeatMode: modes[(idx + 1) % 3] };
    });
  }, []);

  const toggleLike = useCallback(async (songId: string) => {
    // Optimistic update
    setLikedSongs((prev) => {
      const next = new Set(prev);
      if (next.has(songId)) next.delete(songId);
      else next.add(songId);
      return next;
    });

    if (!session) return;
    
    try {
      const response = await fetch(`/api/songs/${songId}/like`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${session.access_token}` }
      });
      if (response.ok) {
        const { liked } = await response.json();
        setLikedSongs((prev) => {
          const next = new Set(prev);
          if (liked) next.add(songId);
          else next.delete(songId);
          return next;
        });
      }
    } catch (err) {
      console.error("Error toggling like:", err);
    }
  }, [session]);

  const setPlaybackSpeed = useCallback((speed: number) => {
    setState((prev) => ({ ...prev, playbackSpeed: speed }));
  }, []);

  const setSleepTimer = useCallback((minutes: number | null) => {
    if (sleepRef.current) clearTimeout(sleepRef.current);
    setState((prev) => ({ ...prev, sleepTimer: minutes }));
    
    if (minutes !== null) {
      // Set the "stop" timer
      sleepRef.current = setTimeout(() => {
        const audio = audioRef.current;
        if (!audio) return;

        // Luxury Fade-out before stopping
        let currentVol = audio.volume;
        const fadeInterval = setInterval(() => {
          if (currentVol > 0.05) {
            currentVol -= 0.05;
            audio.volume = currentVol;
          } else {
            clearInterval(fadeInterval);
            audio.pause();
            audio.volume = state.volume; // Reset volume for next play
            setState((prev) => ({ ...prev, isPlaying: false, sleepTimer: null }));
          }
        }, 200); // 2 seconds total fade approx
      }, minutes * 60 * 1000);
    }
  }, [state.volume]);

  const toggleFullPlayer = useCallback(() => {
    setState((prev) => ({ ...prev, isFullPlayer: !prev.isFullPlayer }));
  }, []);

  const addToQueue = useCallback((song: Song) => {
    setState((prev) => ({ ...prev, queue: [...prev.queue, song] }));
  }, []);

  const removeFromQueue = useCallback((index: number) => {
    setState((prev) => {
      const q = [...prev.queue];
      q.splice(index, 1);
      return { ...prev, queue: q };
    });
  }, []);

  const reorderQueue = useCallback((from: number, to: number) => {
    setState((prev) => {
      const q = [...prev.queue];
      const [moved] = q.splice(from, 1);
      q.splice(to, 0, moved);
      return { ...prev, queue: q };
    });
  }, []);

  const setQueue = useCallback((newQueue: Song[]) => {
    setState((prev) => ({ ...prev, queue: newQueue }));
  }, []);

  // Playlist CRUD
  const createPlaylist = useCallback(async (name: string) => {
    if (!session) return;
    try {
      const response = await apiFetch('/api/playlists', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name })
      });
      if (response.ok) {
        const newPl = await response.json();
        setCustomPlaylists((prev) => [...prev, { 
          id: newPl.id, 
          name: newPl.name, 
          songs: [], 
          createdAt: new Date(newPl.created_at).getTime() 
        }]);
      }
    } catch (err) {
      console.error("Error creating playlist:", err);
    }
  }, [session]);

  const deletePlaylist = useCallback(async (id: string) => {
    if (!session) return;
    try {
      const response = await apiFetch(`/api/playlists/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${session.access_token}` }
      });
      if (response.ok) {
        setCustomPlaylists((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (err) {
      console.error("Error deleting playlist:", err);
    }
  }, [session]);

  const renamePlaylist = useCallback(async (id: string, name: string) => {
    if (!session) return;
    try {
      const response = await apiFetch(`/api/playlists/${id}`, {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name })
      });
      if (response.ok) {
        setCustomPlaylists((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)));
      }
    } catch (err) {
      console.error("Error renaming playlist:", err);
    }
  }, [session]);

  const addToPlaylist = useCallback(async (playlistId: string, songId: string) => {
    if (!session) return;
    try {
      const response = await apiFetch(`/api/playlists/${playlistId}/songs`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ songId })
      });
      if (response.ok) {
        setCustomPlaylists((prev) =>
          prev.map((p) => (p.id === playlistId && !p.songs.includes(songId) ? { ...p, songs: [...p.songs, songId] } : p))
        );
      }
    } catch (err) {
      console.error("Error adding to playlist:", err);
    }
  }, [session]);

  const removeFromPlaylist = useCallback(async (playlistId: string, songId: string) => {
    if (!session) return;
    try {
      const response = await apiFetch(`/api/playlists/${playlistId}/songs/${songId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${session.access_token}` }
      });
      if (response.ok) {
        setCustomPlaylists((prev) =>
          prev.map((p) => (p.id === playlistId ? { ...p, songs: p.songs.filter((s) => s !== songId) } : p))
        );
      }
    } catch (err) {
      console.error("Error removing from playlist:", err);
    }
  }, [session]);
  const reorderPlaylist = useCallback((playlistId: string, from: number, to: number) => {
    setCustomPlaylists((prev) =>
      prev.map((p) => {
        if (p.id !== playlistId) return p;
        const songs = [...p.songs];
        const [moved] = songs.splice(from, 1);
        songs.splice(to, 0, moved);
        return { ...p, songs };
      })
    );
  }, []);

  const updateEQBand = useCallback((index: number, gain: number) => {
    setState((prev) => {
      const nextGains = [...prev.eqGains];
      nextGains[index] = gain;
      localStorage.setItem('melodify_eq_gains', JSON.stringify(nextGains));
      
      if (eqNodesRef.current[index]) {
        eqNodesRef.current[index].gain.value = gain;
      }
      
      return { ...prev, eqGains: nextGains };
    });
  }, []);
  
  const updateStereoBalance = useCallback((balance: number) => {
    setState((prev) => {
      localStorage.setItem('melodify_stereo_balance', JSON.stringify(balance));
      if (pannerNodeRef.current) {
        pannerNodeRef.current.pan.setTargetAtTime(balance, 0, 0.1);
      }
      return { ...prev, stereoBalance: balance };
    });
  }, []);

  const setCrossfadeDur = useCallback((duration: number) => {
    setState((prev) => {
      localStorage.setItem('melodify_crossfade_dur', JSON.stringify(duration));
      return { ...prev, crossfadeDur: duration };
    });
  }, []);

  const toggleMiniPlayer = useCallback(() => {
    setState((prev) => ({ ...prev, isMiniPlayer: !prev.isMiniPlayer }));
  }, []);

  const setReverbLevel = useCallback((level: number) => {
    setState((prev) => {
      localStorage.setItem('melodify_reverb_level', JSON.stringify(level));
      const refs = (window as any)._reverbRef;
      if (refs) {
        refs.reverbGain.gain.setTargetAtTime(level, 0, 0.1);
        refs.dryGain.gain.setTargetAtTime(1 - level, 0, 0.1);
      }
      return { ...prev, reverbLevel: level };
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      switch (e.code) {
        case "Space":
          e.preventDefault();
          togglePlay();
          break;
        case "ArrowRight":
          if (e.shiftKey) nextTrack();
          else seek((audioRef.current?.currentTime || 0) + 5);
          break;
        case "ArrowLeft":
          if (e.shiftKey) prevTrack();
          else seek(Math.max((audioRef.current?.currentTime || 0) - 5, 0));
          break;
        case "ArrowUp":
          e.preventDefault();
          setState((prev) => ({ ...prev, volume: Math.min(prev.volume + 0.05, 1), isMuted: false }));
          break;
        case "ArrowDown":
          e.preventDefault();
          setState((prev) => ({ ...prev, volume: Math.max(prev.volume - 0.05, 0) }));
          break;
        case "KeyM":
          toggleMute();
          break;
        case "KeyS":
          if (!e.ctrlKey && !e.metaKey) toggleShuffle();
          break;
        case "KeyR":
          cycleRepeat();
          break;
        case "KeyL":
          if (state.currentSong) toggleLike(state.currentSong.id);
          break;
        case "KeyF":
          toggleFullPlayer();
          break;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [togglePlay, nextTrack, prevTrack, seek, toggleMute, toggleShuffle, cycleRepeat, toggleLike, toggleFullPlayer, state.currentSong]);

  // Update MediaSession API for browser notifications
  useEffect(() => {
    if (!state.currentSong || !("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: state.currentSong.title,
      artist: state.currentSong.artist,
      album: state.currentSong.album,
      artwork: [{ src: state.currentSong.coverUrl, sizes: "300x300", type: "image/jpeg" }],
    });
    navigator.mediaSession.setActionHandler("play", togglePlay);
    navigator.mediaSession.setActionHandler("pause", togglePlay);
    navigator.mediaSession.setActionHandler("previoustrack", prevTrack);
    navigator.mediaSession.setActionHandler("nexttrack", nextTrack);
  }, [state.currentSong, togglePlay, prevTrack, nextTrack]);
  
  // Dynamic Theme Update
  useEffect(() => {
    if (!state.currentSong) return;
    
    getDominantColor(state.currentSong.coverUrl).then(({ primary, secondary, accent }) => {
      document.documentElement.style.setProperty('--primary', primary);
      document.documentElement.style.setProperty('--secondary', secondary);
      document.documentElement.style.setProperty('--accent', accent);
    });
  }, [state.currentSong]);

  const toggleLyrics = useCallback(() => {
    setState((prev) => ({ ...prev, isLyricsOpen: !prev.isLyricsOpen }));
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        ...state,
        playSong,
        togglePlay,
        nextTrack,
        prevTrack,
        seek,
        setVolume,
        toggleMute,
        toggleShuffle,
        cycleRepeat,
        toggleLike,
        likedSongs,
        setPlaybackSpeed,
        setSleepTimer,
        setReverbLevel,
        setSidebarOpen: (open: boolean) => setState(prev => ({ ...prev, isSidebarOpen: open })),
        toggleFullPlayer,
        customPlaylists,
        createPlaylist,
        deletePlaylist,
        renamePlaylist,
        addToPlaylist,
        removeFromPlaylist,
        reorderPlaylist,
        addToQueue,
        removeFromQueue,
        reorderQueue,
        setQueue,
        updateEQBand,
        updateStereoBalance,
        setCrossfadeDur,
        toggleMiniPlayer,
        toggleLyrics,
        analyserNode,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}
