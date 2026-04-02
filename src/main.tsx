import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { fetchCurrentUser, login, logout, AuthUser } from './auth';
import Header from './components/Header';
import UserPage from './pages/UserPage';
import LoginPage from './pages/LoginPage';

function App() {
  const [user, setUser] = useState<AuthUser | null | undefined>(undefined); // undefined = loading
  const [loginError, setLoginError] = useState('');

  // On mount: check if session cookie is still valid
  useEffect(() => {
    fetchCurrentUser().then(setUser);
  }, []);

  const handleLogin = async (username: string, password: string) => {
    try {
      const u = await login(username, password);
      setUser(u);
      setLoginError('');
    } catch {
      setLoginError('Invalid username or password.');
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
  };

  if (user === undefined) {
    return <div style={{ padding: 40, textAlign: 'center', fontFamily: 'sans-serif', color: '#888' }}>Loading...</div>;
  }

  if (!user) {
    return <LoginPage onLogin={handleLogin} error={loginError} />;
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f7fa', fontFamily: 'sans-serif' }}>
      <Header user={user} onLogout={handleLogout} />
      <UserPage currentUserId={user.UserId} onAvatarUpdate={avatarUrl => setUser(u => u ? { ...u, avatarUrl } : u)} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
