import { useState, useEffect } from 'react'
import axios from 'axios'
import Chat from './components/Chat'
import Login from './components/Login'
import { initializeEcho } from './echo'
import './App.css'

axios.defaults.baseURL = 'http://127.0.0.1:8000';
console.log('Axios base URL set to:', axios.defaults.baseURL);
const token = localStorage.getItem('auth_token');
if (token) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [receiverId, setReceiverId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    if (localStorage.getItem('auth_token')) {
      try {
        const response = await axios.get('/api/user');
        setCurrentUser(response.data);
        initializeEcho(localStorage.getItem('auth_token'));
        // Default receiver
        setReceiverId(response.data.id === 1 ? 2 : 1);
      } catch (err) {
        localStorage.removeItem('auth_token');
        delete axios.defaults.headers.common['Authorization'];
      }
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    try {
      await axios.post('/api/logout');
    } catch (err) {
      console.error('Logout failed', err);
    }
    localStorage.removeItem('auth_token');
    delete axios.defaults.headers.common['Authorization'];
    initializeEcho(null);
    setCurrentUser(null);
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>جاري التحميل...</div>;

  return (
    <div className="App">
      {!currentUser ? (
        <Login onLoginSuccess={(user) => {
          setCurrentUser(user);
          setReceiverId(user.id === 1 ? 2 : 1);
        }} />
      ) : (
        <div>
          <header style={{
            padding: '10px 20px',
            background: '#282c34',
            color: 'white',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
              <span style={{ fontWeight: 'bold' }}>أهلاً، {currentUser.name}</span>
              <select
                value={receiverId}
                onChange={(e) => setReceiverId(parseInt(e.target.value))}
                style={{ padding: '5px', borderRadius: '4px' }}
              >
                <option value={1}>تشات مع User 1</option>
                <option value={2}>تشات مع User 2</option>
              </select>
            </div>
            <button
              onClick={handleLogout}
              style={{
                padding: '8px 16px',
                background: '#ff4d4d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >خروج</button>
          </header>
          {receiverId && receiverId !== currentUser.id ? (
            <Chat currentUser={currentUser} receiverId={receiverId} />
          ) : (
            <div style={{ padding: '50px', textAlign: 'center' }}>
              اختر مستخدماً آخر للمحادثة معه.
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default App
