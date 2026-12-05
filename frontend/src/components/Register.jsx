import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import AuthLayout, { Field, EyeButton } from './AuthLayout';
import { UserIcon, MailIcon, LockIcon, LoginIcon, ChevronIcon } from './AuthIllustrations';

function readError(err) {
  if (!err.response) return 'Serveur injoignable. Vérifiez que Docker (backend) est lancé.';
  const errors = err.response.data?.errors;
  if (errors?.email) return 'Cet email est déjà utilisé ou invalide.';
  if (errors?.password) return 'Mot de passe invalide (8 caractères minimum).';
  return err.response.data?.message || "Erreur lors de l'inscription.";
}
export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.password_confirmation) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }setLoading(true);
    setError('');
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(readError(err));
    } finally {
      setLoading(false);
    }
  };

 const type = show ? 'text' : 'password';
 
   return (
     <AuthLayout
       title="Inscription"
       subtitle="Créez votre compte en quelques secondes !"
       footer={
         <Link className="login-alt" to="/login">
           Déjà un compte ? <strong>Se connecter</strong> <ChevronIcon />
         </Link>
       }
     >
       {error && <p className="error">{error}</p>}
       <form onSubmit={handleSubmit}>
         <Field icon={<UserIcon />}>
           <input name="name" placeholder="Nom complet" aria-label="Nom complet" autoComplete="name" onChange={handleChange} required />
         </Field>
         <Field icon={<MailIcon />}>
           <input name="email" type="email" placeholder="Email" aria-label="Email" autoComplete="email" onChange={handleChange} required />
         </Field>
         <Field icon={<LockIcon />} trailing={<EyeButton shown={show} onClick={() => setShow(!show)} />}>
           <input name="password" type={type} minLength="8" placeholder="Mot de passe (8 caractères min.)" aria-label="Mot de passe" autoComplete="new-password" onChange={handleChange} required />
         </Field>
         <Field icon={<LockIcon />}>
           <input name="password_confirmation" type={type} placeholder="Confirmer le mot de passe" aria-label="Confirmer le mot de passe" autoComplete="new-password" onChange={handleChange} required />
         </Field>
         <button className="login-submit" type="submit" disabled={loading}>
           <LoginIcon /> {loading ? 'Création...' : "S'inscrire"}
         </button>
       </form>
     </AuthLayout>
 );
}
