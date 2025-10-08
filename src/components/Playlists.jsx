// Import React hooks and axios
import { useState, useEffect } from 'react';
import axios from 'axios';

function Playlists({ token, songs, onPlaySong }) {
  
  // STATE 1: Store all playlists
  const [playlists, setPlaylists] = useState([]);
  
  // STATE 2: Show/hide create playlist form
  const [showCreateForm, setShowCreateForm] = useState(false);
  
  // STATE 3: New playlist name
  const [newPlaylistName, setNewPlaylistName] = useState('');
  
  // STATE 4: Selected playlist to view details
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  
  // STATE 5: Loading states
  const [loading, setLoading] = useState(true);

  // FUNCTION 1: Fetch all playlists on component load
  useEffect(() => {
    fetchPlaylists();
  }, []);

  // FUNCTION 2: Get playlists from backend
  const fetchPlaylists = async () => {
    try {
      const response = await axios.get('http://localhost:3500/playlists', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPlaylists(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching playlists:', error);
      setLoading(false);
    }
  };

  // FUNCTION 3: Create new playlist
  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;

    try {
      await axios.post(
        'http://localhost:3500/playlists',
        { name: newPlaylistName },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert('Playlist created!');
      setNewPlaylistName('');
      setShowCreateForm(false);
      fetchPlaylists(); // refresh list
    } catch (error) {
      alert('Failed to create playlist!');
    }
  };

  // FUNCTION 4: View playlist details (with songs)
  const viewPlaylistDetails = async (playlistId) => {
    try {
      const response = await axios.get(
        `http://localhost:3500/playlists/${playlistId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSelectedPlaylist(response.data);
    } catch (error) {
      alert('Failed to load playlist!');
    }
  };

  // FUNCTION 5: Add song to playlist
  const addSongToPlaylist = async (songId) => {
    if (!selectedPlaylist) return;

    try {
      await axios.post(
        `http://localhost:3500/playlists/${selectedPlaylist._id}/add-song`,
        { songId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert('Song added to playlist!');
      viewPlaylistDetails(selectedPlaylist._id); // refresh playlist
    } catch (error) {
      alert('Failed to add song!');
    }
  };

  // FUNCTION 6: Remove song from playlist
  const removeSongFromPlaylist = async (songId) => {
    if (!selectedPlaylist) return;

    try {
      await axios.post(
        `http://localhost:3500/playlists/${selectedPlaylist._id}/remove-song`,
        { songId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert('Song removed!');
      viewPlaylistDetails(selectedPlaylist._id); // refresh
    } catch (error) {
      alert('Failed to remove song!');
    }
  };

  // FUNCTION 7: Delete entire playlist
  const deletePlaylist = async (playlistId) => {
    if (!confirm('Delete this playlist?')) return;

    try {
      await axios.delete(
        `http://localhost:3500/playlists/${playlistId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert('Playlist deleted!');
      setSelectedPlaylist(null);
      fetchPlaylists();
    } catch (error) {
      alert('Failed to delete playlist!');
    }
  };

  // RENDER: The UI
  return (
    <div style={styles.container}>
      
      {/* HEADER */}
      <div style={styles.header}>
        <h2 style={styles.title}>My Playlists</h2>
        <button 
          onClick={() => setShowCreateForm(!showCreateForm)}
          style={styles.createBtn}
        >
          {showCreateForm ? 'Cancel' : '+ Create Playlist'}
        </button>
      </div>

      {/* CREATE FORM */}
      {showCreateForm && (
        <form onSubmit={handleCreatePlaylist} style={styles.createForm}>
          <input
            type="text"
            placeholder="Playlist name (e.g. Gym Hits)"
            value={newPlaylistName}
            onChange={(e) => setNewPlaylistName(e.target.value)}
            style={styles.input}
            required
          />
          <button type="submit" style={styles.submitBtn}>
            Create
          </button>
        </form>
      )}

      {/* MAIN CONTENT */}
      <div style={styles.content}>
        
        {/* LEFT: Playlist List */}
        <div style={styles.playlistList}>
          <h3 style={styles.sectionTitle}>Your Playlists ({playlists.length})</h3>
          
          {loading ? (
            <p>Loading...</p>
          ) : playlists.length === 0 ? (
            <p style={styles.emptyMsg}>No playlists yet. Create one!</p>
          ) : (
            playlists.map((playlist) => (
              <div 
                key={playlist._id}
                style={{
                  ...styles.playlistItem,
                  backgroundColor: selectedPlaylist?._id === playlist._id ? '#6c5ce7' : '#f8f9fa'
                }}
                onClick={() => viewPlaylistDetails(playlist._id)}
              >
                <div>
                  <p style={styles.playlistName}>{playlist.name}</p>
                  <p style={styles.songCount}>
                    {playlist.songs?.length || 0} songs
                  </p>
                </div>
                {selectedPlaylist?._id === playlist._id && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePlaylist(playlist._id);
                    }}
                    style={styles.deleteBtn}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))
          )}
        </div>

        {/* RIGHT: Playlist Details */}
        <div style={styles.detailsPanel}>
          {selectedPlaylist ? (
            <>
              <h3 style={styles.sectionTitle}>{selectedPlaylist.name}</h3>
              
              {/* Songs in this playlist - NOW CLICKABLE TO PLAY */}
              <div style={styles.songsInPlaylist}>
                <h4>Songs in Playlist ({selectedPlaylist.songs?.length || 0})</h4>
                {selectedPlaylist.songs?.length === 0 ? (
                  <p style={styles.emptyMsg}>No songs yet. Add some below!</p>
                ) : (
                  selectedPlaylist.songs?.map((song) => (
                    <div 
                      key={song._id} 
                      style={{...styles.songItem, cursor: 'pointer'}}
                      onClick={() => onPlaySong(song)}
                    >
                      <div>
                        <p style={styles.songTitle}>{song.title}</p>
                        <p style={styles.songArtist}>{song.artist}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeSongFromPlaylist(song._id);
                        }}
                        style={styles.removeBtn}
                      >
                        Remove
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Add songs section */}
              <div style={styles.addSongsSection}>
                <h4>Add Songs</h4>
                {songs.length === 0 ? (
                  <p style={styles.emptyMsg}>No songs available</p>
                ) : (
                  songs
                    .filter(song => !selectedPlaylist.songs?.find(s => s._id === song._id))
                    .map((song) => (
                      <div key={song._id} style={styles.availableSong}>
                        <div>
                          <p style={styles.songTitle}>{song.title}</p>
                          <p style={styles.songArtist}>{song.artist}</p>
                        </div>
                        <button
                          onClick={() => addSongToPlaylist(song._id)}
                          style={styles.addBtn}
                        >
                          + Add
                        </button>
                      </div>
                    ))
                )}
              </div>
            </>
          ) : (
            <div style={styles.noSelection}>
              <p>Select a playlist to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// STYLES
const styles = {
  container: {
    backgroundColor: '#16213e',
    padding: '20px',
    borderRadius: '10px',
    marginTop: '20px',
    color: 'white',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  title: {
    margin: 0,
  },
  createBtn: {
    padding: '10px 20px',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  createForm: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    padding: '15px',
    backgroundColor: '#0f3460',
    borderRadius: '8px',
  },
  input: {
    flex: 1,
    padding: '10px',
    fontSize: '16px',
    border: '2px solid #444',
    borderRadius: '8px',
    backgroundColor: '#1a1a2e',
    color: 'white',
  },
  submitBtn: {
    padding: '10px 30px',
    backgroundColor: '#6c5ce7',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  content: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
  },
  playlistList: {
    backgroundColor: '#0f3460',
    padding: '20px',
    borderRadius: '10px',
    maxHeight: '60vh',
    overflowY: 'auto',
  },
  sectionTitle: {
    marginTop: 0,
    marginBottom: '15px',
  },
  playlistItem: {
    padding: '15px',
    marginBottom: '10px',
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  playlistName: {
    margin: 0,
    fontWeight: 'bold',
    color: '#333',
  },
  songCount: {
    margin: 0,
    fontSize: '14px',
    color: '#666',
  },
  deleteBtn: {
    padding: '5px 10px',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
  },
  detailsPanel: {
    backgroundColor: '#0f3460',
    padding: '20px',
    borderRadius: '10px',
    maxHeight: '60vh',
    overflowY: 'auto',
  },
  songsInPlaylist: {
    marginBottom: '30px',
  },
  songItem: {
    padding: '12px',
    marginBottom: '8px',
    backgroundColor: '#1a1a2e',
    borderRadius: '6px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  songTitle: {
    margin: 0,
    fontWeight: 'bold',
  },
  songArtist: {
    margin: 0,
    fontSize: '14px',
    color: '#aaa',
  },
  removeBtn: {
    padding: '6px 12px',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  addSongsSection: {
    marginTop: '20px',
    paddingTop: '20px',
    borderTop: '2px solid #1a1a2e',
  },
  availableSong: {
    padding: '12px',
    marginBottom: '8px',
    backgroundColor: '#1a1a2e',
    borderRadius: '6px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addBtn: {
    padding: '6px 12px',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  emptyMsg: {
    color: '#888',
    fontStyle: 'italic',
  },
  noSelection: {
    textAlign: 'center',
    padding: '100px 20px',
    color: '#888',
  }
};

export default Playlists;