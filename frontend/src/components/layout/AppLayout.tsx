import { Outlet, useLocation } from "react-router-dom";
import AppSidebar from "./AppSidebar";
import NowPlayingBar from "@/components/player/NowPlayingBar";
import FloatingLyrics from "@/components/player/FloatingLyrics";
import MiniPlayer from "@/components/player/MiniPlayer";
import MobileNav from "./MobileNav";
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

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar />
      <main ref={mainRef} className="flex-1 overflow-y-auto pb-28 scrollbar-hidden relative">
        <div className="absolute top-4 right-4 z-30">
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
