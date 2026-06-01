import { useState, useEffect } from 'react';
import './index.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState({ username: '', role: '' });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const login = async (e) => {
    e.preventDefault();
    const username = e.target.username.value;
    const password = e.target.password.value;

    try {
      const res = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();

      if (data.token) {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser({ username: data.username, role: data.role });
      } else {
        alert('Identifiants incorrects');
      }
    } catch (err) {
      alert('Erreur de connexion au serveur');
    }
  };

  const punch = async (type) => {
    setLoading(true);
    try {
      await fetch('http://localhost:5000/api/punch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ type })
      });
      loadHistory();
    } catch (err) {
      alert('Erreur lors du pointage');
    }
    setLoading(false);
  };

  const loadHistory = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/history', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) loadHistory();
  }, [token]);

  if (!token) {
    return (
      <div className="login-container">
        <h1>Pointage à Distance</h1>
        <form onSubmit={login}>
          <input name="username" placeholder="Nom d'utilisateur" required />
          <input name="password" type="password" placeholder="Mot de passe" required />
          <button type="submit">Se connecter</button>
        </form>
        <p><small>Admin : admin / password123</small></p>
      </div>
    );
  }

  return (
    <div className="app-container">
      <h1>👋 Bienvenue, {user.username}</h1>
      
      <div className="punch-buttons">
        <button onClick={() => punch('check-in')} className="btn checkin" disabled={loading}>
          🟢 Check-in (Entrée)
        </button>
        <button onClick={() => punch('check-out')} className="btn checkout" disabled={loading}>
          🔴 Check-out (Sortie)
        </button>
      </div>

      <h2>Historique des pointages</h2>
      <ul className="history">
        {history.map((p, i) => (
          <li key={i}>
            <strong>{new Date(p.timestamp).toLocaleString('fr-FR')}</strong> — 
            {p.type === 'check-in' ? ' Entrée' : ' Sortie'}
          </li>
        ))}
      </ul>

      {user.role === 'admin' && <p style={{color: 'gold'}}>🔑 Mode Administrateur</p>}
    </div>
  );
}

export default App;