// Import necessary React hooks and axios
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Playlists from './Playlists';

function Player({ token }) {
  
  // STATE 1: Store all songs from backend
  const [songs, setSongs] = useState([]);
  
  // STATE 2: Track which song is currently playing (null = none)
  const [currentSong, setCurrentSong] = useState(null);
  
  // STATE 3: Track if music is playing or paused
  const [isPlaying, setIsPlaying] = useState(false);
  
  // STATE 4: Show/hide upload form
  const [showUpload, setShowUpload] = useState(false);
  
  // STATE 5: Loading state
  const [loading, setLoading] = useState(true);
  
  // REF: Reference to the HTML audio element (to control playback)
  const audioRef = useRef(null);

  // FUNCTION 1: Fetch all songs from backend when component loads
  useEffect(() => {
    fetchSongs();
  }, []); // empty array = run only once when component mounts

  // FUNCTION 2: Get songs from backend
  const fetchSongs = async () => {
    try {
      const response = await axios.get('http://localhost:3500/songs');
      setSongs(response.data); // save songs to state
      setLoading(false);
    } catch (error) {
      alert('Failed to load songs!');
      setLoading(false);
    }
  };

  // FUNCTION 3: Play a specific song
  const playSong = (song) => {
    setCurrentSong(song);  // set as current song
    setIsPlaying(true);     // mark as playing
    
    // Wait a tiny bit for audio element to load the new song, then play
    setTimeout(() => {
      audioRef.current?.play();
    }, 100);
  };

  // FUNCTION 4: Toggle play/pause for current song
  const togglePlayPause = () => {
    if (isPlaying) {
      audioRef.current?.pause(); // pause the audio
      setIsPlaying(false);
    } else {
      audioRef.current?.play();  // play the audio
      setIsPlaying(true);
    }
  };

  // FUNCTION 5: Play next song in the list
  const playNext = () => {
    if (!currentSong || songs.length === 0) return;
    
    // Find current song index
    const currentIndex = songs.findIndex(s => s._id === currentSong._id);
    // Get next song (loop back to start if at end)
    const nextIndex = (currentIndex + 1) % songs.length;
    playSong(songs[nextIndex]);
  };

  // FUNCTION 6: Play previous song
  const playPrevious = () => {
    if (!currentSong || songs.length === 0) return;
    
    const currentIndex = songs.findIndex(s => s._id === currentSong._id);
    // Get previous song (loop to end if at start)
    const prevIndex = currentIndex === 0 ? songs.length - 1 : currentIndex - 1;
    playSong(songs[prevIndex]);
  };

  // FUNCTION 7: Logout user
  const handleLogout = () => {
    localStorage.removeItem('token'); // remove token
    window.location.reload(); // refresh page (goes back to login)
  };

  // RENDER: The UI
  return (
    <div style={styles.container}>
      
      {/* TOP BAR with title and logout */}
      <div style={styles.topBar}>
        <h1 style={styles.title}>🎵 My Music Player</h1>
        <div style={styles.topButtons}>
          <button 
            onClick={() => setShowUpload(!showUpload)} 
            style={styles.uploadBtn}
          >
            {showUpload ? 'Close Upload' : '+ Upload Song'}
          </button>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </div>

      {/* UPLOAD FORM - only show if showUpload is true */}
      {showUpload && (
        <UploadForm token={token} onUploadSuccess={fetchSongs} />
      )}

      {/* MAIN CONTENT AREA */}
      <div style={styles.mainContent}>
        
        {/* LEFT SIDE: Song List */}
        <div style={styles.songList}>
          <h2 style={styles.sectionTitle}>All Songs ({songs.length})</h2>
          
          {loading ? (
            <p>Loading songs...</p>
          ) : songs.length === 0 ? (
            <p>No songs yet. Upload one!</p>
          ) : (
            songs.map((song) => (
              <div 
                key={song._id} 
                style={{
                  ...styles.songItem,
                  backgroundColor: currentSong?._id === song._id ? '#6c5ce7' : '#f8f9fa'
                }}
                onClick={() => playSong(song)}
              >
                <div>
                  <p style={styles.songTitle}>{song.title}</p>
                  <p style={styles.songArtist}>{song.artist}</p>
                </div>
                {currentSong?._id === song._id && isPlaying && (
                  <span style={styles.playingIcon}>▶</span>
                )}
              </div>
            ))
          )}
        </div>

        {/* RIGHT SIDE: Now Playing / Player Controls */}
        <div style={styles.playerSection}>
          {currentSong ? (
            <>
              <h2 style={styles.sectionTitle}>Now Playing</h2>
              <div style={styles.nowPlaying}>

                <h3 style={styles.currentTitle}>{currentSong.title}</h3>
                <p style={styles.currentArtist}>{currentSong.artist}</p>
                {currentSong.album && (
                  <p style={styles.currentAlbum}>Album: {currentSong.album}</p>
                )}
              </div>

              {/* PLAYER CONTROLS */}
              <div style={styles.controls}>
                <button onClick={playPrevious} style={styles.controlBtn}>
                  ⏮ Previous
                </button>
                <button onClick={togglePlayPause} style={styles.playBtn}>
                  {isPlaying ? '⏸ Pause' : '▶ Play'}
                </button>
                <button onClick={playNext} style={styles.controlBtn}>
                  Next ⏭
                </button>
              </div>

              {/* HIDDEN AUDIO ELEMENT - this actually plays the music */}
              <audio 
                ref={audioRef}
                src={currentSong.url}
                onEnded={playNext} // auto play next when song ends
              />
            </>
          ) : (
            <div style={styles.noSongSelected}>
              <p>Select a song to start playing 🎵</p>
            </div>
          )}
        </div>
      </div>

      {/* PLAYLISTS SECTION */}
      <Playlists token={token} songs={songs} onPlaySong={playSong} />
    </div>

    
  );
  
}

// UPLOAD FORM COMPONENT (nested inside Player.jsx for simplicity)
function UploadForm({ token, onUploadSuccess }) {
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    album: ''
  });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      alert('Please select an audio file!');
      return;
    }

    setUploading(true);
    
    // Prepare form data for file upload
    const data = new FormData();
    data.append('song', file);
    data.append('title', formData.title);
    data.append('artist', formData.artist);
    data.append('album', formData.album);

    try {
      await axios.post('http://localhost:3500/songs/upload', data, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      alert('Song uploaded successfully! 🎉');
      // Reset form
      setFormData({ title: '', artist: '', album: '' });
      setFile(null);
      onUploadSuccess(); // refresh song list
      
    } catch (error) {
      alert('Upload failed: ' + (error.response?.data?.message || 'Error'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={styles.uploadForm}>
      <h3>Upload New Song</h3>
      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="text"
          placeholder="Song Title"
          value={formData.title}
          onChange={(e) => setFormData({...formData, title: e.target.value})}
          style={styles.input}
          required
        />
        <input
          type="text"
          placeholder="Artist Name"
          value={formData.artist}
          onChange={(e) => setFormData({...formData, artist: e.target.value})}
          style={styles.input}
          required
        />
        <input
          type="text"
          placeholder="Album (optional)"
          value={formData.album}
          onChange={(e) => setFormData({...formData, album: e.target.value})}
          style={styles.input}
        />
        <input
          type="file"
          accept="audio/*"
          onChange={(e) => setFile(e.target.files[0])}
          style={styles.fileInput}
          required
        />
        <button type="submit" style={styles.submitBtn} disabled={uploading}>
          {uploading ? 'Uploading...' : 'Upload Song'}
        </button>
      </form>
    </div>
  );
}

// STYLES
const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#1a1a2e',
    color: 'white',
    padding: '20px',
  },
  topBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    padding: '20px',
    backgroundColor: '#16213e',
    borderRadius: '10px',
  },
  title: {
    margin: 0,
  },
  topButtons: {
    display: 'flex',
    gap: '10px',
  },
  uploadBtn: {
    padding: '10px 20px',
    backgroundColor: '#6c5ce7',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  logoutBtn: {
    padding: '10px 20px',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  uploadForm: {
    backgroundColor: '#16213e',
    padding: '20px',
    borderRadius: '10px',
    marginBottom: '20px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginTop: '15px',
  },
  input: {
    padding: '12px',
    fontSize: '16px',
    border: '2px solid #444',
    borderRadius: '8px',
    backgroundColor: '#0f3460',
    color: 'white',
  },
  fileInput: {
    padding: '10px',
    backgroundColor: '#0f3460',
    color: 'white',
    borderRadius: '8px',
  },
  submitBtn: {
    padding: '12px',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  mainContent: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
  },
  songList: {
    backgroundColor: '#16213e',
    padding: '20px',
    borderRadius: '10px',
    maxHeight: '70vh',
    overflowY: 'auto',
  },
  sectionTitle: {
    marginTop: 0,
    marginBottom: '20px',
  },
  songItem: {
    padding: '15px',
    marginBottom: '10px',
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    transition: 'all 0.3s',
  },
  songTitle: {
    margin: 0,
    fontWeight: 'bold',
    color: '#333',
  },
  songArtist: {
    margin: 0,
    fontSize: '14px',
    color: '#666',
  },
  playingIcon: {
    fontSize: '20px',
    color: 'white',
  },
  playerSection: {
    backgroundColor: '#16213e',
    padding: '20px',
    borderRadius: '10px',
  },
  nowPlaying: {
    textAlign: 'center',
    padding: '30px',
    backgroundColor: '#0f3460',
    borderRadius: '10px',
    marginBottom: '20px',
  },
  currentTitle: {
    margin: '10px 0',
    fontSize: '24px',
  },
  currentArtist: {
    margin: '5px 0',
    color: '#aaa',
  },
  currentAlbum: {
    margin: '5px 0',
    fontSize: '14px',
    color: '#888',
  },
  controls: {
    display: 'flex',
    justifyContent: 'center',
    gap: '15px',
    marginTop: '20px',
  },
  controlBtn: {
    padding: '12px 24px',
    backgroundColor: '#444',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
  },
  playBtn: {
    padding: '12px 32px',
    backgroundColor: '#6c5ce7',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '18px',
    fontWeight: 'bold',
  },
  noSongSelected: {
    textAlign: 'center',
    padding: '100px 20px',
    color: '#888',
  }
};

export default Player;