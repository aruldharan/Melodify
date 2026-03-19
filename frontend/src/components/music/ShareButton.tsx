import { Share2, Check, Copy, Link } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface ShareButtonProps {
  title: string;
  type: "song" | "playlist" | "album" | "artist";
  id: string;
  size?: number;
}

export default function ShareButton({ title, type, id, size = 16 }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const url = `${window.location.origin}/${type === "song" ? "song" : type === "playlist" ? "playlist" : type === "album" ? "album" : "artist"}/${id}`;
    
    try {
      if (navigator.share) {
        await navigator.share({ title: `Check out: ${title}`, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        toast.success("Link copied to clipboard!");
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      onClick={handleShare}
      className="text-muted-foreground hover:text-foreground transition-colors"
      title="Share"
    >
      {copied ? <Check size={size} className="text-primary" /> : <Share2 size={size} />}
    </button>
  );
}
