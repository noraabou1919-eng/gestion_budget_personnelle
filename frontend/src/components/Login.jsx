import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import AuthLayout, { Field, EyeButton } from './AuthLayout';
import { MailIcon, LockIcon, LoginIcon, ChevronIcon } from './AuthIllustrations';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(form.email, form.password);
      navigate('/');
    }  catch (err) {
      if (!err.response) {
        setError('Serveur injoignable. Vérifiez que Docker (backend) est lancé.');
      } else {
        setError(err.response.data?.message || 'Email ou mot de passe incorrect.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
     <AuthLayout
       title="Connexion"
       subtitle="Bon retour parmi nous !"
       footer={
         <Link className="login-alt" to="/register">
           Pas de compte ? <strong>S'inscrire</strong> <ChevronIcon />
         </Link>
       }
     >
       {error && <p className="error">{error}</p>}
       <form onSubmit={handleSubmit}>
         <Field icon={<MailIcon />}>
           <input name="email" type="email" placeholder="Email" aria-label="Email" autoComplete="email" onChange={handleChange} required />
         </Field>
         <Field icon={<LockIcon />} trailing={<EyeButton shown={show} onClick={() => setShow(!show)} />}>
           <input name="password" type={show ? 'text' : 'password'} placeholder="Mot de passe" aria-label="Mot de passe" autoComplete="current-password" onChange={handleChange} required />
         </Field>
         <button className="login-submit" type="submit" disabled={loading}>
           <LoginIcon /> {loading ? 'Connexion...' : 'Se connecter'}
         </button>
       </form>
     </AuthLayout>
   );
 }
