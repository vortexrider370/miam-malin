import { useState } from 'react';
import { createAccount, login, AccountError } from '../lib/accounts.js';

// Écran de connexion et de création de compte (local à cet appareil).
export default function Auth({ onAuthenticated }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [pseudo, setPseudo] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isSignup = mode === 'signup';

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (isSignup && password !== confirm) {
      setError('Les deux mots de passe ne sont pas identiques.');
      return;
    }
    setBusy(true);
    try {
      const account = isSignup ? await createAccount(pseudo, password) : await login(pseudo, password);
      onAuthenticated(account);
    } catch (err) {
      setError(err instanceof AccountError ? err.message : 'Une erreur est survenue. Réessayez.');
      setBusy(false);
    }
  }

  function switchMode(next) {
    setMode(next);
    setError('');
    setPassword('');
    setConfirm('');
  }

  return (
    <main className="auth">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-brand" aria-hidden="true">🥕</div>
        <h1 id="auth-title">{isSignup ? 'Créer mon compte' : 'Se connecter'}</h1>
        <p className="muted small">Votre compte est enregistré sur cet appareil.</p>

        <div className="auth-tabs" aria-label="Choix du formulaire">
          <button type="button" className="chip" aria-pressed={!isSignup} onClick={() => switchMode('login')}>
            J’ai déjà un compte
          </button>
          <button type="button" className="chip" aria-pressed={isSignup} onClick={() => switchMode('signup')}>
            Nouveau compte
          </button>
        </div>

        <form className="form" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="auth-pseudo">Pseudo</label>
            <input id="auth-pseudo" value={pseudo} onChange={(e) => setPseudo(e.target.value)} autoComplete="username" autoFocus />
          </div>
          <div className="field">
            <label htmlFor="auth-password">Mot de passe</label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
            />
            {isSignup && <p className="hint">6 caractères minimum.</p>}
          </div>
          {isSignup && (
            <div className="field">
              <label htmlFor="auth-confirm">Confirmer le mot de passe</label>
              <input id="auth-confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
            </div>
          )}

          {error && <p className="error" role="alert">{error}</p>}

          <button type="submit" className="btn primary block" disabled={busy}>
            {busy ? 'Un instant…' : isSignup ? 'Créer mon compte' : 'Se connecter'}
          </button>
        </form>

        <p className="hint auth-note">
          Pas de récupération de mot de passe pour l’instant. Notez-le bien : sans lui, le compte ne peut plus être ouvert.
        </p>
      </section>
    </main>
  );
}
