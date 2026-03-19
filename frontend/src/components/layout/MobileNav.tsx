import { NavLink, useLocation } from "react-router-dom";
import { Home, Search, Library, Radio, Smile } from "lucide-react";
import { motion } from "framer-motion";

const items = [
  { to: "/", icon: Home, label: "Home" },
  { to: "/search", icon: Search, label: "Search" },
  { to: "/library", icon: Library, label: "Library" },
  { to: "/radio", icon: Radio, label: "Radio" },
  { to: "/mood", icon: Smile, label: "Mood" },
];

export default function MobileNav() {
  const location = useLocation();

  return (
    <nav className="md:hidden fixed bottom-[68px] left-0 right-0 z-40 bg-background/90 backdrop-blur-lg border-t border-border/30">
      <div className="flex items-center justify-around h-14 px-1">
        {items.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`relative flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors px-3 py-1.5 rounded-xl ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="mobile-nav-active"
                  className="absolute inset-0 rounded-xl bg-primary/10"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <item.icon size={20} className="relative z-10" />
              <span className="relative z-10">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
