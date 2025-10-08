// Import necessary hooks from React
import { useState } from 'react';
// Import axios to make API calls to backend
import axios from 'axios';

function Login({ onLoginSuccess }) {
  
  // STATE 1: Track if we're showing login or register form
  // true = login form, false = register form
  const [isLogin, setIsLogin] = useState(true);
  
  // STATE 2: Store the form input values
  const [formData, setFormData] = useState({
    name: '',      // only needed for register
    email: '',     // needed for both
    password: ''   // needed for both
  });

  // STATE 3: Show loading message while waiting for backend
  const [loading, setLoading] = useState(false);

  // FUNCTION 1: Update form data when user types
  // This runs every time user types in any input field
  const handleChange = (e) => {
    setFormData({
      ...formData,                    // keep existing values
      [e.target.name]: e.target.value // update only the changed field
    });
  };

  // FUNCTION 2: Handle form submission (Login or Register)
  const handleSubmit = async (e) => {
    e.preventDefault(); // stop page from refreshing
    setLoading(true);   // show loading state
    
    try {
      // Decide which endpoint to call based on login/register
      const endpoint = isLogin ? '/users/login' : '/users/register';
      
      // Prepare data to send
      // For login: only email and password
      // For register: name, email, and password
      const dataToSend = isLogin 
        ? { email: formData.email, password: formData.password }
        : { name: formData.name, email: formData.email, password: formData.password };

      const response = await axios.post(
  `http://localhost:3500${endpoint}`, 
  dataToSend
);

// Save token - try different possible locations
const token = response.data.token || response.data.data?.token || response.data;
console.log('Token received:', token); // DEBUG: see what we got
localStorage.setItem('token', token);
      
      // Show success message
      alert(isLogin ? 'Login successful! 🎉' : 'Registration successful! 🎉');
      
      // Tell parent component (App.jsx) that login was successful
      onLoginSuccess(token);
      
    } catch (error) {
      // If something went wrong, show error message
      const errorMsg = error.response?.data?.message || 'Something went wrong!';
      alert('Error: ' + errorMsg);
    } finally {
      setLoading(false); // hide loading state
    }
  };

  // RENDER: The UI
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        
        {/* Title changes based on login/register */}
        <h2 style={styles.title}>
          {isLogin ? '🎵 Login to Music App' : '🎵 Register'}
        </h2>
        
        {/* The form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          
          {/* Name field - only show for REGISTER */}
          {!isLogin && (
            <input
              type="text"
              name="name"
              placeholder="Your Name"
              value={formData.name}
              onChange={handleChange}
              style={styles.input}
              required
            />
          )}
          
          {/* Email field - show for both login and register */}
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            style={styles.input}
            required
          />
          
          {/* Password field - show for both */}
          <input
            type="password"
            name="password"
            placeholder="Password (min 6 characters)"
            value={formData.password}
            onChange={handleChange}
            style={styles.input}
            minLength={6}
            required
          />
          
          {/* Submit button */}
          <button 
            type="submit" 
            style={styles.button}
            disabled={loading}
          >
            {loading ? 'Please wait...' : (isLogin ? 'Login' : 'Register')}
          </button>
        </form>
        
        {/* Toggle between login and register */}
        <p style={styles.toggleText}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <span 
            onClick={() => setIsLogin(!isLogin)} 
            style={styles.link}
          >
            {isLogin ? 'Register here' : 'Login here'}
          </span>
        </p>
      </div>
    </div>
  );
}

// STYLES: Simple inline styles (no Tailwind needed!)
const styles = {
  // Full screen container, centered
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#1a1a2e',  // dark background
  },
  
  // White card in the center
  card: {
    backgroundColor: 'white',
    padding: '40px',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
    width: '100%',
    maxWidth: '400px',
  },
  
  // Title styling
  title: {
    textAlign: 'center',
    marginBottom: '30px',
    color: '#333',
  },
  
  // Form container
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  
  // Input fields
  input: {
    padding: '14px',
    fontSize: '16px',
    border: '2px solid #ddd',
    borderRadius: '8px',
    outline: 'none',
    transition: 'border 0.3s',
  },
  
  // Submit button
  button: {
    padding: '14px',
    fontSize: '16px',
    fontWeight: 'bold',
    backgroundColor: '#6c5ce7',  // purple
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'background 0.3s',
  },
  
  // Toggle text at bottom
  toggleText: {
    marginTop: '20px',
    textAlign: 'center',
    color: '#666',
  },
  
  // Clickable link
  link: {
    color: '#6c5ce7',
    cursor: 'pointer',
    fontWeight: 'bold',
    textDecoration: 'underline',
  }
};

export default Login;