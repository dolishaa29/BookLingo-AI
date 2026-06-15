import React from "react";
import { Sliders, RotateCcw } from "lucide-react";

export const DEFAULT_VOICE_SETTINGS = { pace: 1.0, pitch: 0, loudness: 1.0 };

const Track = ({ label, value, min, max, step, onChange, display }) => {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-white/70 text-sm font-medium">{label}</span>
        <span className="text-amber-300 text-sm font-semibold tabular-nums min-w-[3rem] text-right">
          {display}
        </span>
      </div>

      <div className="relative h-1.5 rounded-full bg-white/10">
        <div
          className="absolute left-0 top-0 h-full rounded-full bg-amber-400/70"
          style={{ width: `${pct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-amber-400 shadow-lg shadow-amber-400/40 border-2 border-amber-300 pointer-events-none"
          style={{ left: `${pct}%` }}
        />
      </div>

      <div className="flex justify-between text-white/25 text-[10px]">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
};

const VoiceSettings = ({ settings, onChange }) => {
  const set = (key) => (val) => onChange({ ...settings, [key]: val });

  return (
    <div className="h-full rounded-2xl bg-black/40 backdrop-blur-xl border border-white/20 shadow-[0_8px_40px_rgb(0,0,0,0.35)] flex flex-col overflow-hidden">

      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
        <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center">
          <Sliders className="w-4 h-4 text-amber-300" />
        </div>
        <div>
          <p className="text-white font-semibold text-sm">Voice Settings</p>
          <p className="text-white/40 text-xs">Customize your reading experience</p>
        </div>
        <button
          onClick={() => onChange(DEFAULT_VOICE_SETTINGS)}
          className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-white/40 hover:text-amber-300 hover:border-amber-400/40 text-xs transition-all"
          title="Reset to defaults"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-10">

        <div className="flex flex-col gap-2">
          <p className="text-white/30 text-[10px] uppercase tracking-widest font-semibold mb-1">Playback</p>
          <Track
            label="Speed"
            value={settings.pace}
            min={0.5}
            max={2.0}
            step={0.1}
            onChange={set("pace")}
            display={`${settings.pace.toFixed(1)}×`}
          />
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-white/30 text-[10px] uppercase tracking-widest font-semibold mb-1">Audio</p>
          <Track
            label="Volume"
            value={settings.loudness}
            min={0.5}
            max={2.0}
            step={0.1}
            onChange={set("loudness")}
            display={`${settings.loudness.toFixed(1)}×`}
          />
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-white/30 text-[10px] uppercase tracking-widest font-semibold mb-1">Tone</p>
          <Track
            label="Pitch"
            value={settings.pitch}
            min={-20}
            max={20}
            step={1}
            onChange={set("pitch")}
            display={settings.pitch > 0 ? `+${settings.pitch}` : `${settings.pitch}`}
          />
        </div>

      </div>
    </div>
  );
};

export default VoiceSettings;
