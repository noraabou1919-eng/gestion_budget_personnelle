import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch {
      setError('Email ou mot de passe incorrect.');
    }
  };

  return (
    <div className="auth-card">
      <h2>Connexion</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input name="email" type="email" onChange={handleChange} required />
        <label>Mot de passe</label>
        <input name="password" type="password" onChange={handleChange} required />
        <button className="btn" type="submit">Se connecter</button>
      </form>
      <p className="muted">Pas de compte ? <Link to="/register">S'inscrire</Link></p>
    </div>
  );
}
