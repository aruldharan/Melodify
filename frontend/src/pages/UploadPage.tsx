import { useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { apiFetch } from "@/lib/api"; // Added apiFetch import
import { Upload, Music, Image, Loader2, Check, X, Globe, Lock } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { genres } from "@/data/mockData";

export default function UploadPage() {
  const { user, session } = useAuth();
  const navigate = useNavigate();
  const audioRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [album, setAlbum] = useState("");
  const [genre, setGenre] = useState("Other");
  const [isPublic, setIsPublic] = useState(false);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [audioDuration, setAudioDuration] = useState(0);

  if (!user) {
    return (
      <div className="p-6 text-center space-y-4 max-w-md mx-auto mt-20">
        <Upload size={48} className="mx-auto text-muted-foreground/30" />
        <h2 className="text-xl font-bold font-display text-foreground">Sign in to upload</h2>
        <p className="text-sm text-muted-foreground">Create an account to upload and manage your songs.</p>
        <button onClick={() => navigate("/auth")} className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium">
          Sign In
        </button>
      </div>
    );
  }

  const handleAudioSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("audio/")) {
      toast({ title: "Invalid file", description: "Please select an audio file (MP3, WAV, etc.)", variant: "destructive" });
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum 20MB per file", variant: "destructive" });
      return;
    }
    setAudioFile(file);

    // Extract duration
    const audio = new Audio();
    audio.src = URL.createObjectURL(file);
    audio.addEventListener("loadedmetadata", () => {
      setAudioDuration(audio.duration);
      URL.revokeObjectURL(audio.src);
    });

    // Auto-fill title from filename
    if (!title) {
      const name = file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
      setTitle(name);
    }
  };

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please select an image file", variant: "destructive" });
      return;
    }
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!audioFile || !title.trim()) {
      toast({ title: "Missing info", description: "Please add a title and audio file", variant: "destructive" });
      return;
    }

    if (!session) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('artist', artist.trim() || "Unknown Artist");
      formData.append('album', album.trim() || "Unknown Album");
      formData.append('genre', genre);
      formData.append('duration', audioDuration.toString());
      formData.append('is_public', isPublic.toString());
      
      if (audioFile) formData.append('audio', audioFile);
      if (coverFile) formData.append('cover', coverFile);

      // Replaced fetch with apiFetch, maintaining original endpoint and method
      const response = await apiFetch('/api/songs/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        },
        body: formData
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
      }

      toast({ title: "Song uploaded! 🎉", description: `"${title}" is now in your library.` });
      navigate("/library");
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center">
          <Upload size={24} className="text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">Upload Song</h1>
          <p className="text-sm text-muted-foreground">Add your own music to Melodify</p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card/80 rounded-2xl border border-border/50 p-6 space-y-5"
      >
        {/* Audio file */}
        <div>
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Audio File *</label>
          <input ref={audioRef} type="file" accept="audio/*" onChange={handleAudioSelect} className="hidden" />
          <button
            onClick={() => audioRef.current?.click()}
            className={`mt-2 w-full flex items-center gap-3 p-4 rounded-xl border-2 border-dashed transition-all ${
              audioFile ? "border-primary/50 bg-primary/5" : "border-border/50 hover:border-primary/30"
            }`}
          >
            {audioFile ? (
              <>
                <Check size={20} className="text-primary" />
                <div className="text-left flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{audioFile.name}</p>
                  <p className="text-xs text-muted-foreground">{(audioFile.size / 1024 / 1024).toFixed(1)} MB · {audioDuration > 0 ? `${Math.floor(audioDuration / 60)}:${Math.floor(audioDuration % 60).toString().padStart(2, "0")}` : "..."}</p>
                </div>
                <button onClick={(e) => { e.stopPropagation(); setAudioFile(null); }} className="p-1">
                  <X size={14} className="text-muted-foreground" />
                </button>
              </>
            ) : (
              <>
                <Music size={20} className="text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Choose audio file (MP3, WAV, max 20MB)</span>
              </>
            )}
          </button>
        </div>

        {/* Cover art */}
        <div>
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Cover Art</label>
          <input ref={coverRef} type="file" accept="image/*" onChange={handleCoverSelect} className="hidden" />
          <div className="mt-2 flex items-center gap-4">
            <button
              onClick={() => coverRef.current?.click()}
              className="w-24 h-24 rounded-xl border-2 border-dashed border-border/50 hover:border-primary/30 flex items-center justify-center overflow-hidden transition-all"
            >
              {coverPreview ? (
                <img src={coverPreview} alt="Cover" className="w-full h-full object-cover" />
              ) : (
                <Image size={24} className="text-muted-foreground" />
              )}
            </button>
            <p className="text-xs text-muted-foreground">Optional. Square image recommended.</p>
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Song title"
            className="w-full mt-1 bg-muted/50 border border-border/50 rounded-xl py-2.5 px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        {/* Artist & Album row */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Artist</label>
            <input
              type="text"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="Artist name"
              className="w-full mt-1 bg-muted/50 border border-border/50 rounded-xl py-2.5 px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Album</label>
            <input
              type="text"
              value={album}
              onChange={(e) => setAlbum(e.target.value)}
              placeholder="Album name"
              className="w-full mt-1 bg-muted/50 border border-border/50 rounded-xl py-2.5 px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>

        {/* Genre & Visibility */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Genre</label>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full mt-1 bg-muted/50 border border-border/50 rounded-xl py-2.5 px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {genres.filter((g) => g !== "All").map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Visibility</label>
            <button
              onClick={() => setIsPublic(!isPublic)}
              className={`mt-1 w-full flex items-center gap-2 py-2.5 px-4 rounded-xl border text-sm font-medium transition-all ${
                isPublic ? "border-primary/50 bg-primary/10 text-primary" : "border-border/50 bg-muted/50 text-muted-foreground"
              }`}
            >
              {isPublic ? <Globe size={14} /> : <Lock size={14} />}
              {isPublic ? "Public" : "Private"}
            </button>
          </div>
        </div>

        {/* Upload button */}
        <button
          onClick={handleUpload}
          disabled={uploading || !audioFile || !title.trim()}
          className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 transition-opacity"
        >
          {uploading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload size={16} />
              Upload Song
            </>
          )}
        </button>
      </motion.div>
    </div>
  );
}
