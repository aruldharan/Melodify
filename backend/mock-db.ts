// Mock DB Service to unblock UI testing
export const mockDb = {
  users: [
    { id: '1', email: 'test@example.com', password_hash: '$2a$10$abcdefghijklmnopqrstuv', full_name: 'Test User', bio: 'Music lover and tester', favorite_genre: 'Electronic' }
  ],
  songs: [
    { 
      id: 's1', 
      title: 'Midnight City', 
      artist: 'M83', 
      album: 'Hurry Up, We\'re Dreaming',
      genre: 'Electronic',
      file_path: '/uploads/song1.mp3', 
      cover_image_path: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
      user_id: '1',
      duration: 240,
      created_at: new Date().toISOString()
    },
    { 
      id: 's2', 
      title: 'Levitating', 
      artist: 'Dua Lipa', 
      album: 'Future Nostalgia',
      genre: 'Pop',
      file_path: '/uploads/song2.mp3', 
      cover_image_path: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop',
      user_id: '1',
      duration: 203,
      created_at: new Date().toISOString()
    },
    { 
      id: 's3', 
      title: 'Blinding Lights', 
      artist: 'The Weeknd', 
      album: 'After Hours',
      genre: 'Synthwave',
      file_path: '/uploads/song3.mp3', 
      cover_image_path: 'https://images.unsplash.com/photo-1514525253361-b83f8096771c?w=300&h=300&fit=crop',
      user_id: '1',
      duration: 200,
      created_at: new Date().toISOString()
    }
  ],
  likedSongs: new Set<string>(),
  playlists: [] as any[],
  playlistSongs: [] as any[],
  history: [] as any[],
  followedArtists: new Set<string>()
};

export const query = async (text: string, params: any[] = []) => {
  console.log('Mock Query:', text, params);
  
  if (text.includes('SELECT * FROM users WHERE email = $1')) {
    const user = mockDb.users.find(u => u.email === params[0]);
    return { rows: user ? [user] : [] };
  }
  
  if (text.includes('INSERT INTO users')) {
    const newUser = { 
      id: Date.now().toString(), 
      email: params[0], 
      password_hash: params[1], 
      full_name: params[2],
      bio: '',
      favorite_genre: ''
    };
    mockDb.users.push(newUser);
    return { rows: [newUser] };
  }
  
  if (text.includes('SELECT * FROM songs') && (text.includes('WHERE title ILIKE $1 OR artist ILIKE $1') || text.includes('album ILIKE $1'))) {
    const searchTerm = params[0].replace(/%/g, '').toLowerCase();
    const filtered = mockDb.songs.filter(s => 
      s.title.toLowerCase().includes(searchTerm) || 
      s.artist.toLowerCase().includes(searchTerm) ||
      (s.album && s.album.toLowerCase().includes(searchTerm)) ||
      (s.genre && s.genre.toLowerCase().includes(searchTerm))
    );
    return { rows: filtered };
  }
  
  if (text.includes('SELECT genre, COUNT(*)')) {
    const genres: Record<string, number> = {};
    mockDb.songs.forEach(s => {
      if (s.genre) genres[s.genre] = (genres[s.genre] || 0) + 1;
    });
    return { rows: Object.entries(genres).map(([genre, count]) => ({ genre, count })) };
  }

  if (text.includes('SELECT * FROM songs')) {
    if (text.includes('WHERE genre = $1')) {
      return { rows: mockDb.songs.filter(s => s.genre === params[0]) };
    }
    return { rows: mockDb.songs };
  }
  
  if (text.includes('INSERT INTO songs')) {
    const newSong = { 
      id: Date.now().toString(), 
      title: params[0], 
      artist: params[1], 
      album: params[2],
      genre: params[3],
      file_path: params[4], 
      cover_image_path: params[5], 
      user_id: params[6], 
      duration: params[7],
      created_at: new Date().toISOString()
    };
    mockDb.songs.push(newSong);
    return { rows: [newSong] };
  }

  if (text.includes('SELECT * FROM liked_songs')) {
    const userId = params[0];
    const songId = params[1];
    const liked = mockDb.likedSongs.has(`${userId}:${songId}`);
    return { rows: liked ? [{ user_id: userId, song_id: songId }] : [] };
  }

  if (text.includes('INSERT INTO liked_songs')) {
    mockDb.likedSongs.add(`${params[0]}:${params[1]}`);
    return { rows: [] };
  }

  if (text.includes('DELETE FROM liked_songs')) {
    mockDb.likedSongs.delete(`${params[0]}:${params[1]}`);
    return { rows: [] };
  }

  if (text.includes('SELECT song_id FROM liked_songs')) {
    const userId = params[0];
    const ids = Array.from(mockDb.likedSongs)
      .filter(s => s.startsWith(`${userId}:`))
      .map(s => s.split(':')[1]);
    return { rows: ids.map(id => ({ song_id: id })) };
  }

  if (text.includes('SELECT * FROM playlists')) {
    return { rows: mockDb.playlists.filter(p => p.user_id === params[0]) };
  }

  if (text.includes('INSERT INTO playlists')) {
    const newPlaylist = { id: Date.now().toString(), name: params[0], user_id: params[1], created_at: new Date().toISOString() };
    mockDb.playlists.push(newPlaylist);
    return { rows: [newPlaylist] };
  }

  if (text.includes('DELETE FROM playlists')) {
    mockDb.playlists = mockDb.playlists.filter(p => p.id !== params[0]);
    return { rows: [] };
  }

  if (text.includes('SELECT s.* FROM songs s')) {
    const playlistId = params[0];
    const songIds = mockDb.playlistSongs.filter(ps => ps.playlist_id === playlistId).map(ps => ps.song_id);
    const songs = mockDb.songs.filter(s => songIds.includes(s.id));
    return { rows: songs };
  }

  if (text.includes('INSERT INTO playlist_songs')) {
    mockDb.playlistSongs.push({ playlist_id: params[0], song_id: params[1], created_at: new Date().toISOString() });
    return { rows: [] };
  }

  if (text.includes('DELETE FROM playlist_songs')) {
    mockDb.playlistSongs = mockDb.playlistSongs.filter(ps => !(ps.playlist_id === params[0] && ps.song_id === params[1]));
    return { rows: [] };
  }

  if (text.includes('UPDATE users SET full_name = $1')) {
    const user = mockDb.users.find(u => u.id === params[3]);
    if (user) {
      user.full_name = params[0];
      user.bio = params[1];
      user.favorite_genre = params[2];
    }
    return { rows: user ? [user] : [] };
  }

  if (text.includes('INSERT INTO playback_history')) {
    const entry = { id: Date.now().toString(), user_id: params[0], song_id: params[1], played_at: new Date().toISOString() };
    mockDb.history.push(entry);
    return { rows: [entry] };
  }

  if (text.includes('SELECT s.* FROM songs s') && text.includes('playback_history')) {
    const userId = params[0];
    const history = mockDb.history
      .filter(h => h.user_id === userId)
      .sort((a, b) => new Date(b.played_at).getTime() - new Date(a.played_at).getTime())
      .slice(0, 50);
    const songIds = history.map(h => h.song_id);
    const songs = mockDb.songs.filter(s => songIds.includes(s.id));
    return { rows: songs };
  }

  if (text.includes('SELECT count(*) as total_plays')) {
    const userId = params[0];
    const userHistory = mockDb.history.filter(h => h.user_id === userId);
    return { rows: [{
      total_plays: userHistory.length,
      total_minutes: Math.floor(userHistory.reduce((acc, h) => {
        const song = mockDb.songs.find(s => s.id === h.song_id);
        return acc + (song?.duration || 0);
      }, 0) / 60)
    }] };
  }

  if (text.includes('INSERT INTO followed_artists')) {
    mockDb.followedArtists.add(params[1]);
    return { rows: [{ user_id: params[0], artist_id: params[1] }] };
  }

  if (text.includes('DELETE FROM followed_artists')) {
    mockDb.followedArtists.delete(params[1]);
    return { rows: [] };
  }

  if (text.includes('SELECT artist_id FROM followed_artists')) {
    return { rows: Array.from(mockDb.followedArtists).map(id => ({ artist_id: id })) };
  }

  return { rows: [] };
};
