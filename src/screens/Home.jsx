import { PageHeader, Card, ExpiryBadge, EmptyState } from '../components/ui.jsx';
import { expiryStatus, greeting, formatQty } from '../lib/utils.js';
import { allowedRecipes, missingCount } from '../lib/matching.js';

// Recette du jour : parmi les recettes autorisées, on prend les plus faciles à faire
// avec le stock actuel, puis on tourne selon le jour de l'année.
function recipeOfTheDay(state, now) {
  const candidates = allowedRecipes(state.recipes, state.prefs)
    .map((r) => ({ r, missing: missingCount(r, state.stock, now) }))
    .sort((a, b) => a.missing - b.missing);
  if (candidates.length === 0) return null;
  const pool = candidates.filter((c) => c.missing === candidates[0].missing).slice(0, 3);
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / 86400000);
  return pool[dayOfYear % pool.length];
}

export default function Home({ state, go, now }) {
  const stockWithStatus = state.stock.map((s) => ({ ...s, status: expiryStatus(s.expiry, now) }));
  const urgent = stockWithStatus
    .filter((s) => s.status.key === 'expired' || s.status.key === 'soon')
    .sort((a, b) => (a.expiry || '9').localeCompare(b.expiry || '9'));
  const toBuy = state.shopping.filter((i) => !i.checked).length;
  const today = recipeOfTheDay(state, now);

  return (
    <>
      <PageHeader title={`${greeting(now)} !`} subtitle="Voici ce qu’il y a chez vous aujourd’hui." />

      <div className="stats">
        <button type="button" className="stat" onClick={() => go('stock')}>
          <span className="stat-num">{state.stock.length}</span>
          <span>aliment{state.stock.length > 1 ? 's' : ''} en stock</span>
        </button>
        <button type="button" className="stat" onClick={() => go('shopping')}>
          <span className="stat-num">{toBuy}</span>
          <span>à acheter</span>
        </button>
      </div>

      <Card>
        <div className="card-head">
          <h2>À utiliser bientôt</h2>
          <button type="button" className="link-btn" onClick={() => go('stock', { soonOnly: true })}>
            Voir tout
          </button>
        </div>
        {urgent.length === 0 ? (
          <p className="muted">Rien à utiliser en urgence. Bravo !</p>
        ) : (
          <ul className="plain-list">
            {urgent.slice(0, 5).map((s) => (
              <li key={s.id} className="urgent-row">
                <div>
                  <strong>{s.name}</strong>
                  <div className="muted small">{formatQty(s.quantity, s.unit)}</div>
                </div>
                <ExpiryBadge status={s.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2>Recette du jour</h2>
        {today ? (
          <button type="button" className="recipe-teaser" onClick={() => go('recipe', { id: today.r.id })}>
            <span className="emoji-big" aria-hidden="true">{today.r.emoji}</span>
            <span>
              <strong>{today.r.title}</strong>
              <span className="muted small block">
                {today.r.time} min · {today.missing === 0 ? 'Prête avec votre stock' : `Il manque ${today.missing} ingrédient${today.missing > 1 ? 's' : ''}`}
              </span>
            </span>
          </button>
        ) : (
          <EmptyState icon="🍽" title="Aucune recette disponible" text="Vos préférences excluent toutes les recettes. Modifiez-les dans Profil." />
        )}
      </Card>

      <h2 className="section-title">Accès rapide</h2>
      <div className="quick-grid">
        <button type="button" className="quick" onClick={() => go('stock', { openAdd: true })}>
          <span aria-hidden="true">➕</span> Ajouter un aliment
        </button>
        <button type="button" className="quick" onClick={() => go('recipes')}>
          <span aria-hidden="true">📖</span> Voir les recettes
        </button>
        <button type="button" className="quick" onClick={() => go('shopping')}>
          <span aria-hidden="true">🛒</span> Ma liste de courses
        </button>
        <button type="button" className="quick" onClick={() => go('planning')}>
          <span aria-hidden="true">📅</span> Mon planning
        </button>
      </div>
    </>
  );
}
