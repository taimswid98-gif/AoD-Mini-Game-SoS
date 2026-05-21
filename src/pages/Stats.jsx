import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, Search } from "lucide-react";
import { Input } from "../components/ui/input";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Stats() {
  const nav = useNavigate();
  const [players, setPlayers] = useState([]);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${API}/stats?limit=50`);
        setPlayers(res.data || []);
        if (res.data?.length) setActive(res.data[0]);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = players.filter((p) =>
    p.player_name.toLowerCase().includes(query.toLowerCase())
  );

  const accuracy = active
    ? Math.round(((active.total_goals || 0) / Math.max(active.total_shots || 1, 1)) * 100)
    : 0;

  return (
    <div className="min-h-screen px-6 md:px-12 lg:px-20 py-10" data-testid="stats-screen">
      <div className="flex items-center justify-between">
        <button
          onClick={() => nav("/")}
          data-testid="stats-back"
          className="flex items-center gap-2 text-white/60 hover:text-white uppercase tracking-[0.2em] text-xs"
        >
          <ArrowLeft className="w-4 h-4" /> Menu
        </button>
        <div className="text-xs uppercase tracking-[0.3em] text-white/40">Career Stats</div>
      </div>

      <h1 className="font-display text-6xl md:text-8xl uppercase mt-6 leading-none">
        Player <span className="text-[#00FF87]">Stats</span>
      </h1>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4">
          <div className="glass-panel rounded-md">
            <div className="p-4 border-b border-white/10 flex items-center gap-2">
              <Search className="w-4 h-4 text-white/50" />
              <Input
                placeholder="Search players"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                data-testid="stats-search"
                className="bg-transparent border-0 text-white placeholder:text-white/40 focus-visible:ring-0 p-0"
              />
            </div>
            <div className="max-h-[60vh] overflow-y-auto">
              {loading && <div className="px-4 py-6 text-white/50 text-sm">Loading…</div>}
              {!loading && filtered.length === 0 && (
                <div className="px-4 py-6 text-white/50 text-sm" data-testid="stats-empty">
                  No players yet.
                </div>
              )}
              {filtered.map((p) => (
                <button
                  key={p.player_name}
                  onClick={() => setActive(p)}
                  data-testid={`player-row-${p.player_name}`}
                  className={`w-full text-left px-4 py-3 flex items-center justify-between border-b border-white/5 hover:bg-white/5 transition ${
                    active?.player_name === p.player_name ? "bg-[#00FF87]/10" : ""
                  }`}
                >
                  <div>
                    <div className="font-semibold text-sm">{p.player_name}</div>
                    <div className="text-[10px] uppercase tracking-widest text-white/40">
                      {p.total_games} games
                    </div>
                  </div>
                  <div className="font-display text-2xl tracking-tighter text-[#00FF87]">
                    {p.best_score}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          {active ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="col-span-2 md:col-span-3 glass-panel-solid p-6 rounded-sm">
                <div className="text-xs uppercase tracking-[0.3em] text-[#00FF87]">Profile</div>
                <div className="font-display text-6xl md:text-7xl uppercase mt-2 leading-none">
                  {active.player_name}
                </div>
              </div>
              <StatCard label="Best Score" value={active.best_score} tone="volt" testId="stat-best-score" />
              <StatCard label="Best Streak" value={active.best_streak} tone="volt" testId="stat-best-streak" />
              <StatCard label="Games" value={active.total_games} testId="stat-games" />
              <StatCard label="Total Goals" value={active.total_goals} testId="stat-goals" />
              <StatCard label="Total Shots" value={active.total_shots} testId="stat-shots" />
              <StatCard label="Accuracy" value={`${accuracy}%`} tone="volt" testId="stat-accuracy" />
              <StatCard label="Misses" value={active.total_misses} tone="red" testId="stat-misses" />
              <StatCard
                label="Saved Against"
                value={active.total_saves_against}
                tone="red"
                testId="stat-saves-against"
              />
            </div>
          ) : (
            <div className="glass-panel rounded-md p-10 text-center">
              <div className="font-display text-4xl uppercase text-white/40">
                No player selected
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, tone, testId }) {
  const color = tone === "volt" ? "#00FF87" : tone === "red" ? "#FF0B46" : "#ffffff";
  return (
    <div className="glass-panel rounded-md p-5" data-testid={testId}>
      <div className="text-xs uppercase tracking-[0.3em] text-white/50">{label}</div>
      <div className="font-display text-5xl tracking-tighter mt-2" style={{ color }}>
        {value}
      </div>
    </div>
  );
}
