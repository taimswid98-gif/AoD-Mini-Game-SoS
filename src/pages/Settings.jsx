import { useNavigate } from "react-router-dom";
import { ArrowLeft, Volume2, VolumeX } from "lucide-react";
import { useGameStore } from "../lib/gameStore";
import { Switch } from "../components/ui/switch";

export default function Settings() {
  const nav = useNavigate();
  const { muted, toggleMute } = useGameStore();

  return (
    <div className="min-h-screen px-6 md:px-12 lg:px-20 py-10" data-testid="settings-screen">
      <button
        onClick={() => nav("/")}
        data-testid="settings-back"
        className="flex items-center gap-2 text-white/60 hover:text-white uppercase tracking-[0.2em] text-xs"
      >
        <ArrowLeft className="w-4 h-4" /> Menu
      </button>

      <h1 className="font-display text-6xl md:text-8xl uppercase mt-6 leading-none">
        Set<span className="text-[#00FF87]">tings</span>
      </h1>

      <div className="mt-10 max-w-xl glass-panel rounded-md">
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {muted ? <VolumeX className="w-5 h-5 text-white/50" /> : <Volume2 className="w-5 h-5 text-[#00FF87]" />}
            <div>
              <div className="font-semibold">Crowd & FX</div>
              <div className="text-xs uppercase tracking-widest text-white/40">Ambient sound</div>
            </div>
          </div>
          <Switch
            checked={!muted}
            onCheckedChange={() => toggleMute()}
            data-testid="sound-toggle"
          />
        </div>

        <div className="p-5 text-sm text-white/60 space-y-2">
          <div className="flex justify-between">
            <span className="uppercase tracking-widest text-xs text-white/40">Shots per match</span>
            <span className="font-display text-xl text-white">5</span>
          </div>
          <div className="flex justify-between">
            <span className="uppercase tracking-widest text-xs text-white/40">Difficulty</span>
            <span className="font-display text-xl text-white">Pro</span>
          </div>
          <div className="flex justify-between">
            <span className="uppercase tracking-widest text-xs text-white/40">Engine</span>
            <span className="font-display text-xl text-[#00FF87]">Three.js R3F</span>
          </div>
        </div>
      </div>
    </div>
  );
}
