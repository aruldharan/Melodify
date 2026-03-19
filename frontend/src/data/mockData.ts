export interface Song {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  album: string;
  albumId: string;
  duration: number; // seconds
  coverUrl: string;
  audioUrl: string;
  genre: string;
  plays: number;
  liked: boolean;
  lyrics?: string;
}

export interface Artist {
  id: string;
  name: string;
  imageUrl: string;
  genres: string[];
  followers: number;
  bio: string;
}

export interface Album {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  coverUrl: string;
  year: number;
  genre: string;
  songs: string[];
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  songs: string[];
  createdBy: string;
  isLiked: boolean;
}

const covers = [
  "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=300&h=300&fit=crop",
];

// Tamil song covers
const tamilCovers = [
  "https://images.unsplash.com/photo-1615672968435-95cb29ea4c24?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1596727147705-61a532a659bd?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1485579149621-3123dd979885?w=300&h=300&fit=crop",
];

const artistImages = [
  "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1549834125-82d3c48159a3?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1598387993441-a364f854c3e1?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1493676304819-0d7a8d026dcf?w=300&h=300&fit=crop",
];

const tamilArtistImages = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&h=300&fit=crop",
];

// Free CC0 sample music from various sources
const audioUrls = [
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
];

export const artists: Artist[] = [
  { id: "a7", name: "Anirudh Ravichander", imageUrl: tamilArtistImages[0], genres: ["Tamil", "Film", "Rock"], followers: 15000000, bio: "The Rockstar of Kollywood. Known for his high-energy scores and viral hits like 'Hukum' and 'Vaathi Coming'." },
  { id: "a8", name: "A.R. Rahman", imageUrl: tamilArtistImages[1], genres: ["Tamil", "Film", "Classical"], followers: 25000000, bio: "The Mozart of Madras. Oscar winner known for revolutionizing Indian film music since 'Roja'." },
  { id: "a9", name: "Sid Sriram", imageUrl: tamilArtistImages[2], genres: ["Tamil", "Melody", "Soul"], followers: 8500000, bio: "Soulful playback singer whose emotive voice has defined modern Tamil romantic melodies." },
  { id: "a10", name: "Yuvan Shankar Raja", imageUrl: tamilArtistImages[3], genres: ["Tamil", "Rock", "BGM"], followers: 7200000, bio: "The Master of BGM. Known for his cult following and signature rock-infused cinematic scores." },
  { id: "a11", name: "Ilaiyaraaja", imageUrl: tamilArtistImages[0], genres: ["Tamil", "Classical", "Folk"], followers: 12000000, bio: "The Isaignani. A legendary maestro with over 7,000 songs, known for his divine melodies and orchestration." },
  { id: "a12", name: "Harris Jayaraj", imageUrl: tamilArtistImages[1], genres: ["Tamil", "Pop", "Melody"], followers: 5500000, bio: "The Melody King. Famous for his 'Minnal' vibes and stylish, futuristic soundscapes." },
];

export const albums: Album[] = [
  { id: "al7", title: "Jailer", artistId: "a7", artistName: "Anirudh Ravichander", coverUrl: tamilCovers[0], year: 2023, genre: "Tamil", songs: ["s19", "s20", "s21"] },
  { id: "al8", title: "Ponniyin Selvan", artistId: "a8", artistName: "A.R. Rahman", coverUrl: tamilCovers[1], year: 2022, genre: "Tamil", songs: ["s22", "s23", "s24"] },
  { id: "al9", title: "Master", artistId: "a7", artistName: "Anirudh Ravichander", coverUrl: tamilCovers[2], year: 2021, genre: "Tamil", songs: ["s25", "s26", "s27"] },
  { id: "al10", title: "Vikram", artistId: "a7", artistName: "Anirudh Ravichander", coverUrl: tamilCovers[3], year: 2022, genre: "Tamil", songs: ["s28", "s29", "s30"] },
  { id: "al11", title: "Adiye (Bachelor)", artistId: "a9", artistName: "Sid Sriram", coverUrl: tamilCovers[4], year: 2021, genre: "Tamil", songs: ["s31", "s32"] },
  { id: "al12", title: "Paiyaa", artistId: "a10", artistName: "Yuvan Shankar Raja", coverUrl: tamilCovers[5], year: 2010, genre: "Tamil", songs: ["s33", "s34", "s35"] },
  { id: "al13", title: "Mudhuvaga", artistId: "a11", artistName: "Ilaiyaraaja", coverUrl: tamilCovers[0], year: 1980, genre: "Tamil", songs: ["s36", "s37"] },
  { id: "al14", title: "Minnale", artistId: "a12", artistName: "Harris Jayaraj", coverUrl: tamilCovers[1], year: 2001, genre: "Tamil", songs: ["s38", "s39"] },
];

export const songs: Song[] = [
  // Tamil songs - Anirudh (Jailer)
  { id: "s19", title: "Kaavaalaa", artist: "Anirudh Ravichander", artistId: "a7", album: "Jailer", albumId: "al7", duration: 252, coverUrl: tamilCovers[0], audioUrl: audioUrls[0], genre: "Tamil", plays: 45000000, liked: true },
  { id: "s20", title: "Hukum", artist: "Anirudh Ravichander", artistId: "a7", album: "Jailer", albumId: "al7", duration: 218, coverUrl: tamilCovers[0], audioUrl: audioUrls[1], genre: "Tamil", plays: 32000000, liked: true },
  { id: "s21", title: "Vanangaan", artist: "Anirudh Ravichander", artistId: "a7", album: "Jailer", albumId: "al7", duration: 240, coverUrl: tamilCovers[0], audioUrl: audioUrls[2], genre: "Tamil", plays: 18000000, liked: false },

  // Tamil songs - A.R. Rahman (Ponniyin Selvan)
  { id: "s22", title: "Ponni Nadhi", artist: "A.R. Rahman", artistId: "a8", album: "Ponniyin Selvan", albumId: "al8", duration: 285, coverUrl: tamilCovers[1], audioUrl: audioUrls[3], genre: "Tamil", plays: 28000000, liked: true },
  { id: "s23", title: "Chola Chola", artist: "A.R. Rahman", artistId: "a8", album: "Ponniyin Selvan", albumId: "al8", duration: 198, coverUrl: tamilCovers[1], audioUrl: audioUrls[4], genre: "Tamil", plays: 22000000, liked: true },
  { id: "s24", title: "Ratchasa Maamaney", artist: "A.R. Rahman", artistId: "a8", album: "Ponniyin Selvan", albumId: "al8", duration: 265, coverUrl: tamilCovers[1], audioUrl: audioUrls[5], genre: "Tamil", plays: 15000000, liked: false },

  // Tamil songs - Anirudh (Master)
  { id: "s25", title: "Vaathi Coming", artist: "Anirudh Ravichander", artistId: "a7", album: "Master", albumId: "al9", duration: 230, coverUrl: tamilCovers[2], audioUrl: audioUrls[6], genre: "Tamil", plays: 55000000, liked: true },
  { id: "s26", title: "Kutti Story", artist: "Anirudh Ravichander", artistId: "a7", album: "Master", albumId: "al9", duration: 195, coverUrl: tamilCovers[2], audioUrl: audioUrls[7], genre: "Tamil", plays: 38000000, liked: true },
  { id: "s27", title: "Andha Kanna Paathaakaa", artist: "Anirudh Ravichander", artistId: "a7", album: "Master", albumId: "al9", duration: 210, coverUrl: tamilCovers[2], audioUrl: audioUrls[8], genre: "Tamil", plays: 25000000, liked: false },

  // Tamil songs - Anirudh (Vikram)
  { id: "s28", title: "Pathala Pathala", artist: "Anirudh Ravichander", artistId: "a7", album: "Vikram", albumId: "al10", duration: 245, coverUrl: tamilCovers[3], audioUrl: audioUrls[9], genre: "Tamil", plays: 42000000, liked: true },
  { id: "s29", title: "Once Upon a Time", artist: "Anirudh Ravichander", artistId: "a7", album: "Vikram", albumId: "al10", duration: 220, coverUrl: tamilCovers[3], audioUrl: audioUrls[10], genre: "Tamil", plays: 18000000, liked: false },
  { id: "s30", title: "Wasted", artist: "Anirudh Ravichander", artistId: "a7", album: "Vikram", albumId: "al10", duration: 198, coverUrl: tamilCovers[3], audioUrl: audioUrls[11], genre: "Tamil", plays: 15000000, liked: true },

  // Tamil songs - Sid Sriram (Bachelor)
  { id: "s31", title: "Adiye", artist: "Sid Sriram", artistId: "a9", album: "Adiye (Bachelor)", albumId: "al11", duration: 272, coverUrl: tamilCovers[4], audioUrl: audioUrls[12], genre: "Tamil", plays: 35000000, liked: true },
  { id: "s32", title: "Maruvaarthai", artist: "Sid Sriram", artistId: "a9", album: "Adiye (Bachelor)", albumId: "al11", duration: 310, coverUrl: tamilCovers[4], audioUrl: audioUrls[13], genre: "Tamil", plays: 48000000, liked: true },

  // Tamil songs - Yuvan (Paiyaa)
  { id: "s33", title: "En Kadhal Solla", artist: "Yuvan Shankar Raja", artistId: "a10", album: "Paiyaa", albumId: "al12", duration: 325, coverUrl: tamilCovers[5], audioUrl: audioUrls[14], genre: "Tamil", plays: 22000000, liked: true },
  { id: "s34", title: "Thalli Pogathey", artist: "Yuvan Shankar Raja", artistId: "a10", album: "Paiyaa", albumId: "al12", duration: 290, coverUrl: tamilCovers[5], audioUrl: audioUrls[15], genre: "Tamil", plays: 18000000, liked: true },
  { id: "s35", title: "Adiye Azhage", artist: "Yuvan Shankar Raja", artistId: "a10", album: "Paiyaa", albumId: "al12", duration: 268, coverUrl: tamilCovers[5], audioUrl: audioUrls[16], genre: "Tamil", plays: 12000000, liked: false },

  // Tamil songs - Ilaiyaraaja
  { id: "s36", title: "Thendral Vandhu", artist: "Ilaiyaraaja", artistId: "a11", album: "Mudhuvaga", albumId: "al13", duration: 280, coverUrl: tamilCovers[0], audioUrl: audioUrls[17], genre: "Classical", plays: 10000000, liked: true },
  { id: "s37", title: "Raja Raja Chozhan", artist: "Ilaiyaraaja", artistId: "a11", album: "Mudhuvaga", albumId: "al13", duration: 300, coverUrl: tamilCovers[0], audioUrl: audioUrls[18], genre: "Classical", plays: 15000000, liked: true },

  // Tamil songs - Harris Jayaraj
  { id: "s38", title: "Vaseegara", artist: "Harris Jayaraj", artistId: "a12", album: "Minnale", albumId: "al14", duration: 312, coverUrl: tamilCovers[1], audioUrl: audioUrls[0], genre: "Melody", plays: 25000000, liked: true },
  { id: "s39", title: "Venmathi Venmathiye", artist: "Harris Jayaraj", artistId: "a12", album: "Minnale", albumId: "al14", duration: 298, coverUrl: tamilCovers[1], audioUrl: audioUrls[1], genre: "Melody", plays: 20000000, liked: true },
];

export const playlists: Playlist[] = [
  { id: "p1", name: "Tamil Hits 🔥", description: "The biggest chart-busters from Kollywood", coverUrl: tamilCovers[0], songs: ["s19", "s25", "s28", "s31", "s22"], createdBy: "Melodify", isLiked: true },
  { id: "p2", name: "Anirudh Vibes", description: "High-octane hits from the rockstar", coverUrl: tamilCovers[2], songs: ["s19", "s20", "s25", "s26", "s28"], createdBy: "Melodify", isLiked: true },
  { id: "p3", name: "ARR Melodies ❤️", description: "Evergreen classics from the maestro", coverUrl: tamilCovers[1], songs: ["s22", "s23", "s24", "s38", "s39"], createdBy: "Melodify", isLiked: true },
  { id: "p4", name: "Late Night Tamil", description: "Soulful tracks for late night vibes", coverUrl: tamilCovers[4], songs: ["s31", "s32", "s33", "s34", "s38"], createdBy: "You", isLiked: true },
  { id: "p5", name: "Retro Classics 80s", description: "Legendary hits from Ilaiyaraaja", coverUrl: tamilCovers[0], songs: ["s36", "s37", "s33", "s34"], createdBy: "Melodify", isLiked: false },
];

export const genres = ["All", "Kollywood", "Melody", "Rock", "Classical", "Folk", "Gana", "Indie Tamil"];

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function formatPlays(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
  return n.toString();
}
