import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { motion } from "framer-motion";
import { usePlayer } from "@/context/PlayerContext";

const presets: Record<string, number[]> = {
  Flat: [0, 0, 0, 0, 0, 0, 0, 0],
  "Bass Boost": [6, 5, 3, 1, 0, 0, 0, 0],
  Treble: [0, 0, 0, 0, 1, 3, 5, 6],
  Vocal: [-2, 0, 2, 4, 4, 2, 0, -2],
  Electronic: [4, 3, 0, -2, 0, 2, 4, 5],
  Rock: [4, 3, 1, 0, -1, 1, 3, 4],
  Jazz: [3, 2, 0, 1, -1, 0, 2, 3],
  Classical: [4, 3, 2, 1, -1, 0, 2, 4],
};

const bands = ["60Hz", "150Hz", "400Hz", "1kHz", "2.4kHz", "6kHz", "10kHz", "15kHz"];

export default function Equalizer() {
  const { eqGains, updateEQBand, stereoBalance, updateStereoBalance, crossfadeDur, setCrossfadeDur } = usePlayer();
  const [activePreset, setActivePreset] = useState("Flat");
  const [isEnabled, setIsEnabled] = useState(true);

  const applyPreset = (name: string) => {
    setActivePreset(name);
    const presetValues = presets[name];
    presetValues.forEach((val, i) => updateEQBand(i, val));
  };

  const updateBand = (index: number, val: number) => {
    updateEQBand(index, val);
    setActivePreset("Custom");
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display text-foreground">Equalizer</h1>
        <button
          onClick={() => setIsEnabled(!isEnabled)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
            isEnabled ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground"
          }`}
        >
          {isEnabled ? "ON" : "OFF"}
        </button>
      </div>

      {/* Presets */}
      <section>
        <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">Presets</h2>
        <div className="flex flex-wrap gap-2">
          {Object.keys(presets).map((name) => (
            <button
              key={name}
              onClick={() => applyPreset(name)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activePreset === name ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {name}
            </button>
          ))}
          {activePreset === "Custom" && (
            <span className="px-3 py-1.5 rounded-full text-xs font-medium gradient-accent text-accent-foreground">Custom</span>
          )}
        </div>
      </section>

      {/* EQ Bands */}
      <section className={`transition-opacity ${isEnabled ? "opacity-100" : "opacity-30 pointer-events-none"}`}>
        <div className="flex items-end justify-between gap-2 h-52 bg-card rounded-xl p-4">
          {eqGains.map((val, i) => (
            <div key={i} className="flex flex-col items-center gap-2 flex-1">
              <div className="h-36 flex items-center">
                <Slider
                  orientation="vertical"
                  value={[val]}
                  min={-8}
                  max={8}
                  step={0.5}
                  onValueChange={([v]) => updateBand(i, v)}
                  className="h-full"
                />
              </div>
              <span className="text-[9px] text-muted-foreground whitespace-nowrap">{bands[i]}</span>
              <span className="text-[9px] text-primary font-medium">{val > 0 ? `+${val}` : val}dB</span>
            </div>
          ))}
        </div>
      </section>

      {/* Crossfade */}
      <section>
        <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">Crossfade</h2>
        <div className="flex items-center gap-4">
          <span className="text-xs text-muted-foreground w-8">Off</span>
          <Slider value={[crossfadeDur]} min={0} max={12} step={1} onValueChange={([v]) => setCrossfadeDur(v)} className="flex-1" />
          <span className="text-xs text-muted-foreground w-8">{crossfadeDur}s</span>
        </div>
      </section>

      {/* Stereo Balance */}
      <section>
        <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">Stereo Balance</h2>
        <div className="flex items-center gap-4">
          <span className="text-xs text-muted-foreground w-4">L</span>
          <Slider value={[stereoBalance]} min={-1} max={1} step={0.01} onValueChange={([v]) => updateStereoBalance(v)} className="flex-1" />
          <span className="text-xs text-muted-foreground w-4">R</span>
        </div>
        <p className="text-[10px] text-muted-foreground text-center mt-1">
          {stereoBalance === 0 ? "Center" : stereoBalance < 0 ? `Left ${Math.abs(Math.round(stereoBalance * 100))}%` : `Right ${Math.round(stereoBalance * 100)}%`}
        </p>
      </section>
    </div>
  );
}
