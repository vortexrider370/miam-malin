import { useState } from 'react';
import { PageHeader, Card, ConfirmDialog } from '../components/ui.jsx';

export default function Profile({ state, dispatch, notify, account, onLogout, onDelete }) {
  const { prefs } = state;
  const [confirm, setConfirm] = useState(null); // 'resetDemo' | 'wipe' | 'deleteAccount'

  const update = (patch) => dispatch({ type: 'prefs/update', prefs: patch });

  return (
    <>
      <PageHeader title="Profil" subtitle="Quelques réglages pour des suggestions adaptées." />

      <Card>
        <h2>Mon compte</h2>
        <p className="muted small">Connecté en tant que <strong>{account.name}</strong>, sur cet appareil.</p>
        <div className="stack-actions">
          <button type="button" className="btn ghost block" onClick={onLogout}>
            Se déconnecter
          </button>
          <button type="button" className="btn danger-ghost block" onClick={() => setConfirm('deleteAccount')}>
            Supprimer mon compte et mes données
          </button>
        </div>
      </Card>

      <Card>
        <h2>Mon foyer</h2>
        <div className="servings">
          <span id="household-label">Nombre de personnes</span>
          <div className="stepper" role="group" aria-labelledby="household-label">
            <button type="button" className="btn ghost" aria-label="Retirer une personne" onClick={() => update({ householdSize: Math.max(1, prefs.householdSize - 1) })}>
              −
            </button>
            <output aria-live="polite">{prefs.householdSize}</output>
            <button type="button" className="btn ghost" aria-label="Ajouter une personne" onClick={() => update({ householdSize: Math.min(10, prefs.householdSize + 1) })}>
              +
            </button>
          </div>
        </div>
        <p className="hint">Sert de nombre de portions par défaut dans les recettes.</p>
      </Card>

      <Card>
        <h2>Préférences alimentaires</h2>
        <label className="toggle">
          <input type="checkbox" checked={prefs.vegetarian} onChange={(e) => update({ vegetarian: e.target.checked })} />
          <span>Je suis végétarien·ne (ne proposer que les recettes végétariennes)</span>
        </label>
        <div className="field">
          <label htmlFor="avoid">Aliments à éviter (facultatif)</label>
          <input
            id="avoid"
            value={prefs.avoid}
            onChange={(e) => update({ avoid: e.target.value })}
            placeholder="ex. poisson, champignons"
          />
          <p className="hint">Séparez-les par des virgules. Les recettes qui les contiennent sont masquées.</p>
        </div>
      </Card>

      <Card>
        <h2>Apparence</h2>
        <fieldset className="radio-group">
          <legend className="sr-only">Thème</legend>
          <label>
            <input type="radio" name="theme" value="clair" checked={prefs.theme === 'clair'} onChange={() => update({ theme: 'clair' })} />
            Clair
          </label>
          <label>
            <input type="radio" name="theme" value="sombre" checked={prefs.theme === 'sombre'} onChange={() => update({ theme: 'sombre' })} />
            Sombre
          </label>
        </fieldset>
      </Card>

      <Card>
        <h2>Mes données</h2>
        <p className="muted small">
          Tout est enregistré sur cet appareil uniquement. Aucun compte et aucune synchronisation.
        </p>
        <div className="stack-actions">
          <button type="button" className="btn ghost block" onClick={() => setConfirm('resetDemo')}>
            Restaurer les données de démonstration
          </button>
          <button type="button" className="btn danger-ghost block" onClick={() => setConfirm('wipe')}>
            Effacer toutes mes données
          </button>
        </div>
      </Card>

      {confirm === 'resetDemo' && (
        <ConfirmDialog
          title="Restaurer les données de démonstration ?"
          message="Votre stock, vos recettes, votre liste et votre planning seront remplacés par l’exemple de départ."
          confirmLabel="Restaurer"
          danger
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            dispatch({ type: 'data/resetDemo' });
            setConfirm(null);
            notify('Données de démonstration restaurées');
          }}
        />
      )}
      {confirm === 'deleteAccount' && (
        <ConfirmDialog
          title="Supprimer mon compte ?"
          message="Le compte et toutes ses données seront supprimés de cet appareil. Il n’existe pas de récupération."
          confirmLabel="Supprimer définitivement"
          danger
          onCancel={() => setConfirm(null)}
          onConfirm={onDelete}
        />
      )}
      {confirm === 'wipe' && (
        <ConfirmDialog
          title="Effacer toutes mes données ?"
          message="Votre stock, votre liste et votre planning seront supprimés. Cette action est définitive."
          confirmLabel="Tout effacer"
          danger
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            dispatch({ type: 'data/wipe' });
            setConfirm(null);
            notify('Données effacées');
          }}
        />
      )}
    </>
  );
}
