import { useState } from 'react';
import Login from './components/Login';
import Player from './components/Player';

function App() {
  // Track if user is logged in
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState(null);

  // When user logs in successfully
  const handleLoginSuccess = (userToken) => {
    setToken(userToken);
    setIsLoggedIn(true);
  };

  return (
    <div>
      {!isLoggedIn ? (
        <Login onLoginSuccess={handleLoginSuccess} />
      ) : (
        <Player token={token} />
      )}
    </div>
  );
}

export default App;