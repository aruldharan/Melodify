export function SkeletonSongRow() {
  return (
    <div className="flex items-center gap-4 px-4 py-2.5 animate-pulse">
      <div className="w-8 h-4 rounded bg-muted" />
      <div className="w-10 h-10 rounded bg-muted" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3.5 w-32 rounded bg-muted" />
        <div className="h-2.5 w-20 rounded bg-muted" />
      </div>
      <div className="h-3 w-10 rounded bg-muted" />
    </div>
  );
}

export function SkeletonSongCard() {
  return (
    <div className="bg-card rounded-xl p-3 animate-pulse">
      <div className="aspect-square rounded-lg bg-muted mb-3" />
      <div className="h-3.5 w-24 rounded bg-muted mb-1.5" />
      <div className="h-2.5 w-16 rounded bg-muted" />
    </div>
  );
}

export function SkeletonArtistCard() {
  return (
    <div className="bg-card rounded-xl p-3 animate-pulse text-center">
      <div className="aspect-square rounded-full bg-muted mb-3 mx-auto" />
      <div className="h-3.5 w-20 rounded bg-muted mx-auto mb-1.5" />
      <div className="h-2.5 w-14 rounded bg-muted mx-auto" />
    </div>
  );
}
