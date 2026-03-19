import { Outlet, useLocation } from "react-router-dom";
import { Music, Settings } from "lucide-react";
import AppSidebar from "./AppSidebar";
import NowPlayingBar from "@/components/player/NowPlayingBar";
import FloatingLyrics from "@/components/player/FloatingLyrics";
import MiniPlayer from "@/components/player/MiniPlayer";
import MobileNav from "./MobileNav";
import { usePlayer } from "@/context/PlayerContext";
import ThemeToggle from "@/components/ThemeToggle";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef } from "react";

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] as const } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.15 } },
};

export default function AppLayout() {
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const { isSidebarOpen, setSidebarOpen } = usePlayer(); // We'll add this to PlayerContext

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    setSidebarOpen(false); // Close sidebar on route change
  }, [location.pathname]);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main ref={mainRef} className="flex-1 overflow-y-auto pb-32 scrollbar-hidden relative">
        <div className="flex items-center justify-between p-4 md:hidden sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Music size={16} className="text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">Melodify</span>
          </div>
          <button onClick={() => setSidebarOpen(true)} className="p-2 glass rounded-full">
            <Settings size={20} />
          </button>
        </div>
        <div className="absolute top-4 right-4 z-30 hidden md:block">
          <ThemeToggle />
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <NowPlayingBar />
      <FloatingLyrics />
      <MiniPlayer />
      <MobileNav />
    </div>
  );
}
