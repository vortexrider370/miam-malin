import { useMemo, useState } from 'react';
import { PageHeader, Card, EmptyState, ConfirmDialog as ConfirmDialogLazy } from '../components/ui.jsx';
import { allowedRecipes, computeMissing, ingredientStatuses, missingCount, normalizeName } from '../lib/matching.js';
import { expiryStatus, formatQty } from '../lib/utils.js';

const FILTERS = [
  { id: 'stock', label: 'Avec mon stock', test: (r, ctx) => missingCount(r, ctx.stock, ctx.now) === 0 },
  { id: 'quick', label: 'Rapides (≤ 20 min)', test: (r) => r.time <= 20 },
  { id: 'veg', label: 'Végétariennes', test: (r) => r.vegetarian },
  { id: 'soon', label: 'Aliment bientôt périmé', test: (r, ctx) => usesSoonItem(r, ctx) },
];

function usesSoonItem(recipe, { stock, now }) {
  return recipe.ingredients.some((ing) => {
    const key = normalizeName(ing.name);
    return stock.some((s) => normalizeName(s.name) === key && expiryStatus(s.expiry, now).key === 'soon');
  });
}

export function RecipeCard({ recipe, stock, now, onOpen }) {
  const missing = missingCount(recipe, stock, now);
  return (
    <Card as="article" className="recipe-card">
      <button type="button" className="recipe-card-btn" onClick={onOpen} aria-label={`Ouvrir la recette ${recipe.title}`}>
        <span className="emoji-big" aria-hidden="true">{recipe.emoji}</span>
        <span className="recipe-card-text">
          <strong>{recipe.title}</strong>
          <span className="muted small block">
            {recipe.time} min · {recipe.servings} pers. · {recipe.difficulty}
          </span>
          <span className={`badge ${missing === 0 ? 'badge-ok' : 'badge-neutral'}`}>
            {missing === 0 ? '✓ Prête avec mon stock' : `Il manque ${missing} ingrédient${missing > 1 ? 's' : ''}`}
          </span>
        </span>
      </button>
    </Card>
  );
}

export default function Recipes({ state, go, now }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState([]);

  const visible = useMemo(() => {
    const q = normalizeName(query);
    const ctx = { stock: state.stock, now };
    return allowedRecipes(state.recipes, state.prefs)
      .filter((r) => !q || normalizeName(r.title).includes(q))
      .filter((r) => active.every((id) => FILTERS.find((f) => f.id === id).test(r, ctx)))
      .sort((a, b) => missingCount(a, state.stock, now) - missingCount(b, state.stock, now));
  }, [state.recipes, state.stock, state.prefs, query, active, now]);

  const toggle = (id) => setActive((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  return (
    <>
      <PageHeader title="Recettes" subtitle="Des plats simples, avec des ingrédients courants." />

      <div className="filters">
        <div className="field grow">
          <label htmlFor="recipe-search" className="sr-only">Rechercher une recette</label>
          <input id="recipe-search" type="search" placeholder="Rechercher une recette" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>
      <div className="chips" role="group" aria-label="Filtres de recettes">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" className="chip" aria-pressed={active.includes(f.id)} onClick={() => toggle(f.id)}>
            {f.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon="🍽"
          title="Aucune recette ne correspond"
          text={state.recipes.length === 0 ? 'Vous avez supprimé toutes les recettes. Restaurez les données de démonstration dans Profil.' : 'Essayez un autre filtre ou retirez une préférence alimentaire dans Profil.'}
        >
          {active.length > 0 && (
            <button type="button" className="btn ghost" onClick={() => setActive([])}>
              Retirer les filtres
            </button>
          )}
        </EmptyState>
      ) : (
        <ul className="stack-list">
          {visible.map((r) => (
            <li key={r.id}>
              <RecipeCard recipe={r} stock={state.stock} now={now} onOpen={() => go('recipe', { id: r.id })} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function RecipeDetail({ recipe, state, dispatch, notify, go, now }) {
  const [servings, setServings] = useState(state.prefs.householdSize || recipe.servings);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const statuses = ingredientStatuses(recipe, servings, state.stock, now);
  const missing = statuses.filter((s) => s.status !== 'ok');

  function addMissing() {
    const groups = computeGroupsFor(recipe, servings, state.stock, now);
    if (groups.length === 0) {
      notify('Vous avez déjà tous les ingrédients');
      return;
    }
    dispatch({ type: 'shopping/applyGroups', groups, recipeIds: [recipe.id] });
    notify(`${groups.length} article${groups.length > 1 ? 's' : ''} ajouté${groups.length > 1 ? 's' : ''} à la liste`);
  }

  function remove() {
    dispatch({ type: 'recipe/remove', id: recipe.id });
    notify('Recette supprimée');
    go('recipes');
  }

  return (
    <>
      <button type="button" className="link-btn back" onClick={() => go('recipes')}>
        ← Retour aux recettes
      </button>
      <header className="recipe-hero">
        <span className="emoji-big" aria-hidden="true">{recipe.emoji}</span>
        <div>
          <h1>{recipe.title}</h1>
          <p className="muted">
            {recipe.time} min · {recipe.difficulty} · {recipe.vegetarian ? 'Végétarienne' : 'Non végétarienne'}
          </p>
        </div>
      </header>

      <Card>
        <div className="servings" role="group" aria-label="Nombre de portions">
          <span>Portions</span>
          <div className="stepper">
            <button type="button" className="btn ghost" onClick={() => setServings((n) => Math.max(1, n - 1))} aria-label="Retirer une portion">
              −
            </button>
            <output aria-live="polite">{servings}</output>
            <button type="button" className="btn ghost" onClick={() => setServings((n) => Math.min(12, n + 1))} aria-label="Ajouter une portion">
              +
            </button>
          </div>
        </div>
      </Card>

      <Card>
        <h2>Ingrédients</h2>
        <ul className="ingredients">
          {statuses.map((s) => (
            <li key={s.name}>
              <div>
                <strong>{s.name}</strong>
                <span className="muted"> · {formatQty(s.need.qty, s.need.unit)}</span>
              </div>
              {s.status === 'ok' && <span className="badge badge-ok">✓ En stock</span>}
              {s.status === 'partial' && (
                <span className="badge badge-soon">Stock insuffisant : il manque {formatQty(s.missing.qty, s.missing.unit)}</span>
              )}
              {s.status === 'missing' && <span className="badge badge-neutral">✕ Absent du stock</span>}
            </li>
          ))}
        </ul>
        <p className="small muted">
          {missing.length === 0
            ? 'Vous pouvez cuisiner cette recette avec votre stock.'
            : `${missing.length} ingrédient${missing.length > 1 ? 's' : ''} à acheter pour ${servings} personne${servings > 1 ? 's' : ''}.`}
        </p>
        <div className="stack-actions">
          <button type="button" className="btn primary block" onClick={addMissing}>
            Ajouter les ingrédients manquants à ma liste
          </button>
          <button type="button" className="btn ghost block" onClick={() => go('planning', { addRecipeId: recipe.id, servings })}>
            Planifier cette recette
          </button>
        </div>
      </Card>

      <Card>
        <h2>Préparation</h2>
        <ol className="steps">
          {recipe.steps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      </Card>

      <div className="center">
        <button type="button" className="btn danger-ghost" onClick={() => setConfirmDelete(true)}>
          Supprimer cette recette
        </button>
      </div>

      {confirmDelete && (
        <ConfirmDialogLazy
          title="Supprimer cette recette ?"
          message={`« ${recipe.title} » sera retirée des recettes et du planning. Vous pourrez la restaurer avec les données de démonstration.`}
          onConfirm={remove}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </>
  );
}

function computeGroupsFor(recipe, servings, stock, now) {
  return computeMissing([{ recipe, servings }], stock, now);
}
