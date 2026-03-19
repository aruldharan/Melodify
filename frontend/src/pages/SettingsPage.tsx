import { useState } from "react";
import { usePlayer } from "@/context/PlayerContext";
import { Bell, Globe, Shield, Palette, Volume2, Download, Info, ChevronRight, Keyboard } from "lucide-react";
import { motion } from "framer-motion";

const languages = ["English", "Spanish", "French", "German", "Japanese", "Korean", "Hindi"];
const qualities = ["Low (96 kbps)", "Normal (160 kbps)", "High (320 kbps)", "Very High (Lossless)"];

export default function SettingsPage() {
  const { playbackSpeed, setPlaybackSpeed } = usePlayer();
  const [notifications, setNotifications] = useState({
    newReleases: true,
    playlistUpdates: true,
    weeklyDigest: true,
    browserNotifs: false,
    emailNotifs: false,
  });
  const [language, setLanguage] = useState("English");
  const [quality, setQuality] = useState("High (320 kbps)");
  const [autoplay, setAutoplay] = useState(true);
  const [gapless, setGapless] = useState(true);
  const [normalization, setNormalization] = useState(true);
  const [explicitFilter, setExplicitFilter] = useState(false);
  const [privateSession, setPrivateSession] = useState(false);

  const Toggle = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!value)}
      className={`w-10 h-5 rounded-full transition-colors relative ${value ? "bg-primary" : "bg-muted"}`}
    >
      <motion.div
        animate={{ x: value ? 20 : 2 }}
        className="absolute top-0.5 w-4 h-4 rounded-full bg-primary-foreground shadow"
      />
    </button>
  );

  const Section = ({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) => (
    <section className="bg-card rounded-xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Icon size={16} className="text-primary" />
        <h2 className="text-sm font-bold font-display text-foreground">{title}</h2>
      </div>
      {children}
    </section>
  );

  const Row = ({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) => (
    <div className="flex items-center justify-between py-2">
      <div>
        <p className="text-sm text-foreground">{label}</p>
        {description && <p className="text-[10px] text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  );

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-2xl">
      <h1 className="text-2xl font-bold font-display text-foreground">Settings</h1>

      <Section title="Audio" icon={Volume2}>
        <Row label="Audio Quality" description="Higher quality uses more data">
          <select
            value={quality}
            onChange={(e) => setQuality(e.target.value)}
            className="bg-muted text-foreground text-xs rounded-lg px-3 py-1.5 outline-none"
          >
            {qualities.map((q) => <option key={q}>{q}</option>)}
          </select>
        </Row>
        <Row label="Autoplay" description="Play similar songs when queue ends">
          <Toggle value={autoplay} onChange={setAutoplay} />
        </Row>
        <Row label="Gapless Playback" description="No silence between tracks">
          <Toggle value={gapless} onChange={setGapless} />
        </Row>
        <Row label="Audio Normalization" description="Consistent volume across tracks">
          <Toggle value={normalization} onChange={setNormalization} />
        </Row>
      </Section>

      <Section title="Notifications" icon={Bell}>
        <Row label="New Releases" description="From artists you follow">
          <Toggle value={notifications.newReleases} onChange={(v) => setNotifications((p) => ({ ...p, newReleases: v }))} />
        </Row>
        <Row label="Playlist Updates" description="When playlists are updated">
          <Toggle value={notifications.playlistUpdates} onChange={(v) => setNotifications((p) => ({ ...p, playlistUpdates: v }))} />
        </Row>
        <Row label="Weekly Digest">
          <Toggle value={notifications.weeklyDigest} onChange={(v) => setNotifications((p) => ({ ...p, weeklyDigest: v }))} />
        </Row>
        <Row label="Browser Notifications">
          <Toggle value={notifications.browserNotifs} onChange={(v) => setNotifications((p) => ({ ...p, browserNotifs: v }))} />
        </Row>
      </Section>

      <Section title="Language" icon={Globe}>
        <Row label="Display Language">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-muted text-foreground text-xs rounded-lg px-3 py-1.5 outline-none"
          >
            {languages.map((l) => <option key={l}>{l}</option>)}
          </select>
        </Row>
      </Section>

      <Section title="Privacy" icon={Shield}>
        <Row label="Private Session" description="Your listening won't be visible">
          <Toggle value={privateSession} onChange={setPrivateSession} />
        </Row>
        <Row label="Explicit Content Filter" description="Hide explicit songs">
          <Toggle value={explicitFilter} onChange={setExplicitFilter} />
        </Row>
      </Section>

      <Section title="Keyboard Shortcuts" icon={Keyboard}>
        <div className="grid grid-cols-2 gap-2 text-xs">
          {[
            ["Space", "Play/Pause"],
            ["→", "Seek +5s"],
            ["←", "Seek -5s"],
            ["Shift+→", "Next Track"],
            ["Shift+←", "Prev Track"],
            ["↑/↓", "Volume"],
            ["M", "Mute"],
            ["S", "Shuffle"],
            ["R", "Repeat"],
            ["L", "Like Song"],
            ["F", "Full Player"],
          ].map(([key, desc]) => (
            <div key={key} className="flex items-center justify-between py-1.5 px-2 rounded bg-muted/50">
              <span className="text-muted-foreground">{desc}</span>
              <kbd className="px-1.5 py-0.5 rounded bg-muted text-foreground text-[10px] font-mono">{key}</kbd>
            </div>
          ))}
        </div>
      </Section>

      <Section title="About" icon={Info}>
        <Row label="Version">
          <span className="text-xs text-muted-foreground">2.0.0</span>
        </Row>
        <Row label="Built with">
          <span className="text-xs text-muted-foreground">React + TypeScript</span>
        </Row>
      </Section>
    </div>
  );
}
