import { songs as allSongs, artists, formatPlays } from "@/data/mockData";
import { usePlayer } from "@/context/PlayerContext";
import { useAuth } from "@/context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { BarChart3, Clock, Heart, Music, TrendingUp, Disc, Headphones, Calendar, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function StatsPage() {
  const { recentlyPlayed, likedSongs } = usePlayer();
  const { session } = useAuth();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['listening-stats', session?.user?.id],
    queryFn: async () => {
      const res = await apiFetch('/api/songs/stats', {
        headers: { 'Authorization': `Bearer ${session?.access_token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch stats');
      return res.json();
    },
    enabled: !!session
  });

  const totalHours = stats?.total_minutes ? Math.floor(stats.total_minutes / 60) : 0;
  const topGenres = [
    { name: "Electronic", pct: 32, color: "from-cyan-500 to-blue-600" },
    { name: "Pop", pct: 25, color: "from-pink-500 to-rose-600" },
    { name: "R&B", pct: 18, color: "from-amber-500 to-orange-600" },
    { name: "Lo-fi", pct: 15, color: "from-emerald-500 to-teal-600" },
    { name: "Indie Rock", pct: 10, color: "from-violet-500 to-purple-600" },
  ];

  const topSongs = [...allSongs].sort((a, b) => b.plays - a.plays).slice(0, 5);
  const topArtists = [...artists].sort((a, b) => b.followers - a.followers).slice(0, 5);

  const weeklyData = (stats?.activity_data || [0,0,0,0,0,0,0]).map((mins: number, i: number) => ({
    day: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
    mins
  }));
  const maxMins = Math.max(...weeklyData.map((d: any) => d.mins), 1);

  const hourlyData = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    intensity: Math.sin((i - 6) * Math.PI / 12) * 0.5 + 0.5 + Math.random() * 0.3,
  }));

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold font-display text-foreground">Your Stats</h1>

      {/* Overview cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { icon: Clock, label: "Total Hours", value: `${totalHours}h`, color: "gradient-primary" },
          { icon: Heart, label: "Liked Songs", value: likedSongs.size.toString(), color: "gradient-warm" },
          { icon: Music, label: "Songs Played", value: recentlyPlayed.length.toString(), color: "gradient-accent" },
          { icon: Disc, label: "Top Genre", value: "Electronic", color: "gradient-primary" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card rounded-xl p-4 space-y-2"
          >
            <div className={`w-8 h-8 rounded-lg ${stat.color} flex items-center justify-center`}>
              <stat.icon size={16} className="text-primary-foreground" />
            </div>
            <p className="text-2xl font-bold font-display text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Weekly listening */}
      <section className="bg-card rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 size={16} className="text-primary" />
          <h2 className="text-sm font-bold font-display text-foreground">Weekly Listening</h2>
        </div>
        <div className="flex items-end gap-2 h-32">
          {weeklyData.map((d) => (
            <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${(d.mins / maxMins) * 100}%` }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="w-full rounded-t-md gradient-primary min-h-[4px]"
              />
              <span className="text-[9px] text-muted-foreground">{d.day}</span>
              <span className="text-[9px] text-primary font-medium">{d.mins}m</span>
            </div>
          ))}
        </div>
      </section>

      {/* Listening heatmap */}
      <section className="bg-card rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Calendar size={16} className="text-primary" />
          <h2 className="text-sm font-bold font-display text-foreground">Active Hours</h2>
        </div>
        <div className="flex gap-1">
          {hourlyData.map((d) => (
            <div
              key={d.hour}
              className="flex-1 h-8 rounded-sm transition-colors"
              style={{
                backgroundColor: `hsl(330, 85%, ${30 + d.intensity * 40}%)`,
                opacity: 0.3 + d.intensity * 0.7,
              }}
              title={`${d.hour}:00 - ${Math.round(d.intensity * 100)}% activity`}
            />
          ))}
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[9px] text-muted-foreground">12AM</span>
          <span className="text-[9px] text-muted-foreground">6AM</span>
          <span className="text-[9px] text-muted-foreground">12PM</span>
          <span className="text-[9px] text-muted-foreground">6PM</span>
          <span className="text-[9px] text-muted-foreground">11PM</span>
        </div>
      </section>

      {/* Top genres */}
      <section className="bg-card rounded-xl p-5">
        <h2 className="text-sm font-bold font-display text-foreground mb-4">Top Genres</h2>
        <div className="space-y-3">
          {topGenres.map((g, i) => (
            <div key={g.name} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-foreground font-medium">{g.name}</span>
                <span className="text-muted-foreground">{g.pct}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${g.pct}%` }}
                  transition={{ duration: 0.8, delay: i * 0.1 }}
                  className={`h-full rounded-full bg-gradient-to-r ${g.color}`}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Top songs */}
        <section className="bg-card rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={16} className="text-primary" />
            <h2 className="text-sm font-bold font-display text-foreground">Top Songs</h2>
          </div>
          <div className="space-y-2">
            {topSongs.map((song, i) => (
              <Link key={song.id} to={`/song/${song.id}`} className="flex items-center gap-3 py-1.5 hover:bg-muted/40 rounded-lg px-2 transition-colors">
                <span className="text-xs font-bold text-muted-foreground w-5">{i + 1}</span>
                <img src={song.coverUrl} alt={song.title} className="w-9 h-9 rounded object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{song.title}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{song.artist}</p>
                </div>
                <span className="text-[10px] text-muted-foreground">{formatPlays(song.plays)}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Top artists */}
        <section className="bg-card rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Headphones size={16} className="text-primary" />
            <h2 className="text-sm font-bold font-display text-foreground">Top Artists</h2>
          </div>
          <div className="space-y-2">
            {topArtists.map((artist, i) => (
              <Link key={artist.id} to={`/artist/${artist.id}`} className="flex items-center gap-3 py-1.5 hover:bg-muted/40 rounded-lg px-2 transition-colors">
                <span className="text-xs font-bold text-muted-foreground w-5">{i + 1}</span>
                <img src={artist.imageUrl} alt={artist.name} className="w-9 h-9 rounded-full object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{artist.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{artist.genres.join(", ")}</p>
                </div>
                <span className="text-[10px] text-muted-foreground">{formatPlays(artist.followers)}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
