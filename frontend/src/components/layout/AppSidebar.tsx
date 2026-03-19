import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Home, Search, Library, Plus, Heart, Music, ListMusic, BarChart3, Settings, Sliders, Sparkles, Radio, Clock, Disc3, Smile, TrendingUp, User, LogIn, Upload, Music2, Mic2, Download } from "lucide-react";
import { playlists } from "@/data/mockData";
import { usePlayer } from "@/context/PlayerContext";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { to: "/", icon: Home, label: "Home" },
  { to: "/search", icon: Search, label: "Search" },
  { to: "/library", icon: Library, label: "Your Library" },
  { to: "/discover", icon: Sparkles, label: "Discover" },
  { to: "/charts", icon: TrendingUp, label: "Charts" },
  { to: "/radio", icon: Radio, label: "Radio" },
  { to: "/mood", icon: Smile, label: "Mood" },
  { to: "/genres", icon: Disc3, label: "Genres" },
  { to: "/recent", icon: Clock, label: "Recent" },
  { to: "/queue", icon: ListMusic, label: "Queue" },
  { to: "/upload", icon: Upload, label: "Upload" },
  { to: "/my-songs", icon: Music2, label: "My Songs" },
  { to: "/lyrics", icon: Mic2, label: "Lyrics" },
  { to: "/downloads", icon: Download, label: "Downloads" },
];

const bottomItems = [
  { to: "/stats", icon: BarChart3, label: "Stats" },
  { to: "/equalizer", icon: Sliders, label: "Equalizer" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

interface AppSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function AppSidebar({ isOpen, onClose }: AppSidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { customPlaylists, createPlaylist } = usePlayer();
  const { user, profile } = useAuth();

  const handleNav = (to: string) => {
    navigate(to);
    onClose?.();
  };

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[55] md:hidden"
          />
        )}
      </AnimatePresence>

      <aside className={`${
        isOpen 
          ? "fixed inset-y-0 left-0 z-[60] w-72 shadow-2xl translate-x-0" 
          : "hidden md:flex -translate-x-full md:translate-x-0"
      } flex flex-col w-64 h-full bg-sidebar border-r border-sidebar-border shrink-0 transition-transform duration-300 ease-in-out relative overflow-hidden`}
      >
      {/* Subtle gradient background */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-0 left-0 w-40 h-40 rounded-full blur-[80px]" style={{ background: "hsl(var(--primary) / 0.15)" }} />
        <div className="absolute bottom-20 right-0 w-32 h-32 rounded-full blur-[60px]" style={{ background: "hsl(var(--secondary) / 0.1)" }} />
      </div>

      {/* Content wrapper - Scrollable */}
      <div className="relative z-10 flex-1 flex flex-col overflow-y-auto scrollbar-hidden">
        {/* Logo */}
        <div className="p-6 pb-4">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2.5"
          >
            <motion.div
              whileHover={{ rotate: 10, scale: 1.1 }}
              className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center glow-primary"
            >
              <Music size={18} className="text-primary-foreground" />
            </motion.div>
            <h1 className="font-display text-xl font-bold text-shimmer">Melodify</h1>
          </motion.div>
        </div>

        {/* Nav */}
        <nav className="px-3 space-y-0.5">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? "text-foreground"
                  : "text-sidebar-foreground hover:text-foreground hover:bg-sidebar-accent/50"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active-bg"
                  className="absolute inset-0 rounded-xl bg-sidebar-accent"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-3">
                <item.icon size={18} className={isActive ? "text-primary" : ""} />
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="sidebar-indicator"
                  className="absolute left-0 w-[3px] h-5 rounded-r-full gradient-primary"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
            </NavLink>
          );
        })}
      </nav>

        <div className="mt-5 px-3 space-y-0.5">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => createPlaylist(`My Playlist #${customPlaylists.length + 1}`)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-sidebar-foreground hover:text-foreground hover:bg-sidebar-accent/50 w-full transition-all"
        >
          <div className="w-5 h-5 rounded-md gradient-primary flex items-center justify-center">
            <Plus size={12} className="text-primary-foreground" />
          </div>
          Create Playlist
        </motion.button>
        <NavLink
          to="/liked"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isActive
                ? "bg-sidebar-accent text-foreground"
                : "text-sidebar-foreground hover:text-foreground hover:bg-sidebar-accent/50"
            }`
          }
        >
          <div className="w-5 h-5 rounded-md gradient-warm flex items-center justify-center">
            <Heart size={12} className="text-accent-foreground" />
          </div>
          Liked Songs
        </NavLink>
      </div>

      <div className="h-px bg-sidebar-border/50 mx-5 my-4" />

        {/* Playlists */}
        <div className="px-3 pb-4">
        <AnimatePresence>
          {customPlaylists.map((pl) => (
            <motion.div
              key={pl.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <NavLink
                to={`/my-playlist/${pl.id}`}
                className={({ isActive }) =>
                  `block px-3 py-1.5 text-sm truncate rounded-lg transition-colors ${
                    isActive ? "text-foreground bg-sidebar-accent/50" : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/30"
                  }`
                }
              >
                {pl.name}
              </NavLink>
            </motion.div>
          ))}
        </AnimatePresence>
        {customPlaylists.length > 0 && <div className="h-px bg-sidebar-border/50 mx-2 my-2" />}
        {playlists.map((pl) => (
          <NavLink
            key={pl.id}
            to={`/playlist/${pl.id}`}
            className={({ isActive }) =>
              `block px-3 py-1.5 text-sm truncate rounded-lg transition-colors ${
                isActive ? "text-foreground bg-sidebar-accent/50" : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/30"
              }`
            }
          >
            {pl.name}
          </NavLink>
        ))}
      </div>
    </div>

      {/* Bottom nav */}
      <div className="relative z-10 border-t border-sidebar-border/50 px-3 py-3 space-y-0.5">
        {bottomItems.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                isActive ? "bg-sidebar-accent text-foreground" : "text-sidebar-foreground hover:text-foreground hover:bg-sidebar-accent/50"
              }`}
            >
              <item.icon size={16} className={isActive ? "text-primary" : ""} />
              {item.label}
            </NavLink>
          );
        })}

        {/* User */}
        {user ? (
          <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={() => navigate("/profile")}
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-sidebar-foreground hover:text-foreground hover:bg-sidebar-accent/50 w-full transition-all"
          >
            <div className="w-6 h-6 rounded-full gradient-primary flex items-center justify-center">
              <User size={12} className="text-primary-foreground" />
            </div>
            {profile?.display_name || "Profile"}
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={() => navigate("/auth")}
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-primary hover:bg-sidebar-accent/50 w-full transition-all"
          >
            <LogIn size={16} />
            Sign In
          </motion.button>
        )}
      </div>
    </aside>
    </>
  );
}
