import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { PlayerProvider } from "@/context/PlayerContext";
import { AuthProvider } from "@/context/AuthContext";
import AppLayout from "@/components/layout/AppLayout";
import Home from "./pages/Home";
import SearchPage from "./pages/SearchPage";
import LibraryPage from "./pages/LibraryPage";
import PlaylistPage from "./pages/PlaylistPage";
import CustomPlaylistPage from "./pages/CustomPlaylistPage";
import AlbumPage from "./pages/AlbumPage";
import ArtistPage from "./pages/ArtistPage";
import SongDetailPage from "./pages/SongDetailPage";
import LikedSongsPage from "./pages/LikedSongsPage";
import QueuePage from "./pages/QueuePage";
import StatsPage from "./pages/StatsPage";
import SettingsPage from "./pages/SettingsPage";
import EqualizerPage from "./pages/EqualizerPage";
import SmartPlaylistsPage from "./pages/SmartPlaylistsPage";
import RecentlyPlayedPage from "./pages/RecentlyPlayedPage";
import GenrePage from "./pages/GenrePage";
import RadioPage from "./pages/RadioPage";
import MoodPage from "./pages/MoodPage";
import AuthPage from "./pages/AuthPage";
import ProfilePage from "./pages/ProfilePage";
import ChartsPage from "./pages/ChartsPage";
import UploadPage from "./pages/UploadPage";
import MySongsPage from "./pages/MySongsPage";
import LyricsPage from "./pages/LyricsPage";
import DownloadsPage from "./pages/DownloadsPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <PlayerProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/auth" element={<AuthPage />} />
              <Route element={<AppLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/library" element={<LibraryPage />} />
                <Route path="/playlist/:id" element={<PlaylistPage />} />
                <Route path="/my-playlist/:id" element={<CustomPlaylistPage />} />
                <Route path="/album/:id" element={<AlbumPage />} />
                <Route path="/artist/:id" element={<ArtistPage />} />
                <Route path="/song/:id" element={<SongDetailPage />} />
                <Route path="/liked" element={<LikedSongsPage />} />
                <Route path="/queue" element={<QueuePage />} />
                <Route path="/stats" element={<StatsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/equalizer" element={<EqualizerPage />} />
                <Route path="/discover" element={<SmartPlaylistsPage />} />
                <Route path="/recent" element={<RecentlyPlayedPage />} />
                <Route path="/genres" element={<GenrePage />} />
                <Route path="/radio" element={<RadioPage />} />
                <Route path="/mood" element={<MoodPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/charts" element={<ChartsPage />} />
                <Route path="/upload" element={<UploadPage />} />
                <Route path="/my-songs" element={<MySongsPage />} />
                <Route path="/lyrics" element={<LyricsPage />} />
                <Route path="/downloads" element={<DownloadsPage />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </PlayerProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
