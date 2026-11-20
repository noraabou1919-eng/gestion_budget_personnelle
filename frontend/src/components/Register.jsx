import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [error, setError] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.password_confirmation) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'inscription.");
    }
  };

  return (
    <div className="auth-card">
      <h2>Inscription</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <label>Nom</label>
        <input name="name" onChange={handleChange} required />
        <label>Email</label>
        <input name="email" type="email" onChange={handleChange} required />
        <label>Mot de passe (8 caractères min.)</label>
        <input name="password" type="password" minLength="8" onChange={handleChange} required />
        <label>Confirmer le mot de passe</label>
        <input name="password_confirmation" type="password" onChange={handleChange} required />
        <button className="btn" type="submit">S'inscrire</button>
      </form>
      <p className="muted">Déjà un compte ? <Link to="/login">Se connecter</Link></p>
    </div>
  );
}
