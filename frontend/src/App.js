import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import MainMenu from "./pages/MainMenu";
import TeamSelect from "./pages/TeamSelect";
import Game from "./pages/Game";
import Leaderboard from "./pages/Leaderboard";
import Stats from "./pages/Stats";
import Results from "./pages/Results";
import Settings from "./pages/Settings";

function App() {
  return (
    <div className="App grain min-h-screen noise-bg text-white">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainMenu />} />
          <Route path="/team" element={<TeamSelect />} />
          <Route path="/game" element={<Game />} />
          <Route path="/results" element={<Results />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </BrowserRouter>
      <Toaster theme="dark" position="top-right" />
    </div>
  );
}

export default App;
