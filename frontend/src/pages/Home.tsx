import { songs, playlists, artists, albums } from "@/data/mockData";
import SongCard from "@/components/music/SongCard";
import PlaylistCard from "@/components/music/PlaylistCard";
import ArtistCard from "@/components/music/ArtistCard";
import heroBg from "@/assets/hero-bg.jpg";
import { motion, useScroll, useTransform } from "framer-motion";
import { Play, ChevronRight, Sparkles, TrendingUp, Disc3, Users, Headphones } from "lucide-react";
import { usePlayer } from "@/context/PlayerContext";
import { Link } from "react-router-dom";
import { useRef } from "react";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const } },
};

function SectionHeader({ title, icon: Icon, link, emoji }: { title: string; icon?: any; link?: string; emoji?: string }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div className="flex items-center gap-2.5">
        {Icon && (
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <Icon size={16} className="text-primary-foreground" />
          </div>
        )}
        <h2 className="text-xl sm:text-2xl font-bold font-display text-foreground">
          {title} {emoji && <span>{emoji}</span>}
        </h2>
      </div>
      {link && (
        <Link to={link} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors font-medium uppercase tracking-wider">
          See all <ChevronRight size={14} />
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  const { playSong, recentlyPlayed } = usePlayer();
  const trendingSongs = [...songs].sort((a, b) => b.plays - a.plays).slice(0, 6);
  const quickPlaySongs = recentlyPlayed.length > 0 ? recentlyPlayed.slice(0, 6) : songs.slice(0, 6);
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 400], [0, 120]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);

  const recommendedSongs = (() => {
    if (recentlyPlayed.length > 0) {
      const lastGenre = recentlyPlayed[0].genre;
      const generic = songs.filter(s => s.genre === lastGenre && !recentlyPlayed.find(rp => rp.id === s.id));
      if (generic.length >= 4) return generic.slice(0, 6);
    }
    return [...songs].sort(() => Math.random() - 0.5).slice(0, 6);
  })();

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <div className="min-h-screen">
      {/* Parallax Hero */}
      <div ref={heroRef} className="relative h-[340px] md:h-[400px] overflow-hidden">
        <motion.div style={{ y: heroY }} className="absolute inset-0">
          <img src={heroBg} alt="hero" className="w-full h-[120%] object-cover" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background/50 to-background" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-secondary/10" />
        <motion.div
          style={{ opacity: heroOpacity }}
          className="relative z-10 flex flex-col justify-end h-full p-6 md:p-8 lg:p-12"
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <motion.p
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="text-sm text-muted-foreground mb-2 flex items-center gap-2"
            >
              <Sparkles size={14} className="text-primary" />
              {greeting}
            </motion.p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-display text-foreground leading-tight">
              Discover your{" "}
              <span className="text-shimmer">sound</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-md">
              Millions of Tamil songs, curated playlists, and personalized radio — all in one place.
            </p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-5 flex gap-3"
            >
              <button
                onClick={() => playSong(trendingSongs[0], trendingSongs)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full gradient-primary text-primary-foreground text-sm font-semibold glow-primary hover:scale-105 active:scale-95 transition-transform"
              >
                <Play size={16} className="ml-0.5" fill="currentColor" />
                Play Trending
              </button>
              <Link
                to="/discover"
                className="flex items-center gap-2 px-5 py-2.5 rounded-full glass text-foreground text-sm font-semibold hover:scale-105 active:scale-95 transition-transform"
              >
                <Sparkles size={16} />
                Discover
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      <div className="p-4 md:p-6 lg:p-8 space-y-10">
        {/* Quick play — glass cards */}
        <motion.section variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-50px" }}>
          <SectionHeader title="Quick Play" icon={Headphones} />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
            {quickPlaySongs.map((song, i) => (
              <motion.div
                key={song.id}
                variants={fadeUp}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => playSong(song, songs)}
                className="group flex items-center gap-3 glass rounded-xl overflow-hidden cursor-pointer hover:ring-1 hover:ring-primary/20 transition-all"
              >
                <div className="relative shrink-0">
                  <img src={song.coverUrl} alt={song.title} className="w-14 h-14 object-cover" />
                  <div className="absolute inset-0 bg-background/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Play size={16} className="text-primary-foreground" fill="currentColor" />
                  </div>
                </div>
                <div className="min-w-0 flex-1 py-2">
                  <span className="text-sm font-semibold text-foreground truncate block">{song.title}</span>
                  <span className="text-[11px] text-muted-foreground truncate block">{song.artist}</span>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 mr-3 transform group-hover:translate-x-0 translate-x-2">
                  <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center glow-primary">
                    <Play size={12} className="text-primary-foreground ml-0.5" fill="currentColor" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Recently Played */}
        {recentlyPlayed.length > 0 && (
          <motion.section variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-50px" }}>
            <SectionHeader title="Recently Played" icon={Disc3} link="/recent" />
            <motion.div variants={stagger} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {recentlyPlayed.slice(0, 6).map((song) => (
                <motion.div key={song.id} variants={fadeUp}>
                  <SongCard song={song} queue={recentlyPlayed} />
                </motion.div>
              ))}
            </motion.div>
          </motion.section>
        )}

        {/* Trending */}
        <motion.section variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-50px" }}>
          <SectionHeader title="Trending Now" icon={TrendingUp} link="/charts" emoji="🔥" />
          <motion.div variants={stagger} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {trendingSongs.map((song) => (
              <motion.div key={song.id} variants={fadeUp}>
                <SongCard song={song} queue={trendingSongs} />
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        {/* Albums */}
        <motion.section variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-50px" }}>
          <SectionHeader title="Popular Albums" icon={Disc3} />
          <motion.div variants={stagger} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {albums.map((album) => (
              <motion.div key={album.id} variants={fadeUp}>
                <Link to={`/album/${album.id}`}>
                  <motion.div
                    whileHover={{ y: -6, scale: 1.02 }}
                    className="group glass rounded-xl p-3 cursor-pointer hover:ring-1 hover:ring-primary/20 transition-all"
                  >
                    <div className="relative aspect-square rounded-lg overflow-hidden mb-3 shadow-lg">
                      <img src={album.coverUrl} alt={album.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <p className="text-sm font-semibold text-foreground truncate">{album.title}</p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">{album.artistName} • {album.year}</p>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        {/* Recommended */}
        <motion.section variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-50px" }}>
          <SectionHeader title="Recommended for You" icon={Sparkles} emoji="✨" />
          <motion.div variants={stagger} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {recommendedSongs.map((song) => (
              <motion.div key={song.id} variants={fadeUp}>
                <SongCard song={song} queue={recommendedSongs} />
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        {/* Playlists */}
        <motion.section variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-50px" }}>
          <SectionHeader title="Made for You" icon={Sparkles} />
          <motion.div variants={stagger} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {playlists.map((pl) => (
              <motion.div key={pl.id} variants={fadeUp}>
                <PlaylistCard playlist={pl} />
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        {/* Artists */}
        <motion.section variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-50px" }}>
          <SectionHeader title="Popular Artists" icon={Users} />
          <motion.div variants={stagger} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {artists.map((a) => (
              <motion.div key={a.id} variants={fadeUp}>
                <ArtistCard artist={a} />
              </motion.div>
            ))}
          </motion.div>
        </motion.section>
      </div>
    </div>
  );
}
