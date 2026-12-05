import { WalletLogo, WalletBadge, HeroScene, CheckIcon, EyeIcon, EyeOffIcon } from './AuthIllustrations';
import './Auth.css';

// Champ avec icône à gauche (email, mot de passe...)
export function Field({ icon, children, trailing }) {
  return (
    <div className="login-field">
      <span className="login-field-icon">{icon}</span>
      <span className="login-sep" />
      {children}
      {trailing}
    </div>
  );
}

// Bouton « œil » pour afficher / masquer le mot de passe
export function EyeButton({ shown, onClick }) {
  return (
    <button type="button" className="login-eye" onClick={onClick}
      aria-label={shown ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
      {shown ? <EyeOffIcon /> : <EyeIcon />}
    </button>
  );
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="login-screen">
      <div className="login-card">
        {/* ----- Panneau gauche ----- */}
        <section className="login-left">
          <div className="login-brand">
            <WalletLogo />
            <div>
              <h1>Gestion Budgétaire</h1>
              <em>Personnelle</em>
            </div>
          </div>

          <h2 className="login-tag">
            <i>Prenez</i> <span>le contrôle</span><br />
            <span>de vos</span> <b>finances</b> !
          </h2>

          <ul className="login-checks">
            <li><CheckIcon /> Suivez vos revenus et dépenses</li>
            <li><CheckIcon /> Gérez vos budgets</li>
            <li><CheckIcon /> Atteignez vos objectifs</li>
          </ul>

          <div className="login-scene"><HeroScene /></div>
        </section>

        {/* ----- Panneau droit ----- */}
        <section className="login-right">
          <div className="login-badge"><WalletBadge /></div>
          <h2 className="login-title">{title}</h2>
          <p className="login-sub">{subtitle}</p>
          <span className="login-accent" />

          <div className="login-form">{children}</div>

          {footer && (
            <>
              <div className="login-or"><span>ou</span></div>
              {footer}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
