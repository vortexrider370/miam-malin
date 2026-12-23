import { useEffect, useMemo, useState } from 'react';
import { PageHeader, Card, Modal, EmptyState } from '../components/ui.jsx';
import { computeMissing } from '../lib/matching.js';
import { addDays, formatDateFr, isValidDateStr, MEALS, toDateStr, uid } from '../lib/utils.js';

function mondayOf(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = (d.getDay() + 6) % 7; // lundi = 0
  d.setDate(d.getDate() - day);
  return toDateStr(d);
}

function EntryForm({ initial, recipes, onSave, onDelete, onCancel }) {
  const [recipeId, setRecipeId] = useState(initial.recipeId || recipes[0]?.id || '');
  const [date, setDate] = useState(initial.date);
  const [meal, setMeal] = useState(initial.meal || 'Dîner');
  const [servings, setServings] = useState(String(initial.servings || 2));
  const [error, setError] = useState('');

  function submit(e) {
    e.preventDefault();
    const n = Number(servings);
    if (!recipeId) return setError('Choisissez une recette.');
    if (!isValidDateStr(date)) return setError('Cette date n’existe pas. Vérifiez-la.');
    if (!Number.isInteger(n) || n < 1 || n > 12) return setError('Indiquez entre 1 et 12 personnes.');
    setError('');
    onSave({ id: initial.id || uid(), recipeId, date, meal, servings: n });
  }

  return (
    <Modal
      title={initial.id ? 'Modifier le repas' : 'Planifier une recette'}
      onClose={onCancel}
      footer={
        <>
          {initial.id && (
            <button type="button" className="btn danger-ghost" onClick={onDelete}>Retirer</button>
          )}
          <span className="grow" />
          <button type="button" className="btn ghost" onClick={onCancel}>Annuler</button>
          <button type="submit" form="entry-form" className="btn primary">Enregistrer</button>
        </>
      }
    >
      <form id="entry-form" className="form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="pl-recipe">Recette</label>
          <select id="pl-recipe" value={recipeId} onChange={(e) => setRecipeId(e.target.value)}>
            {recipes.map((r) => (
              <option key={r.id} value={r.id}>{r.title}</option>
            ))}
          </select>
        </div>
        <div className="row">
          <div className="field">
            <label htmlFor="pl-date">Jour</label>
            <input id="pl-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="pl-meal">Repas</label>
            <select id="pl-meal" value={meal} onChange={(e) => setMeal(e.target.value)}>
              {MEALS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="pl-serv">Nombre de personnes</label>
          <input id="pl-serv" inputMode="numeric" value={servings} onChange={(e) => setServings(e.target.value)} />
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </form>
    </Modal>
  );
}

export default function Planning({ state, dispatch, notify, now, params, clearParams }) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [form, setForm] = useState(null);

  const weekStart = useMemo(() => {
    const base = mondayOf(now);
    return addDays(base, weekOffset * 7);
  }, [now, weekOffset]);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);
  const todayStr = toDateStr(now);
  const recipeById = useMemo(() => new Map(state.recipes.map((r) => [r.id, r])), [state.recipes]);

  const weekEntries = state.plan
    .filter((p) => days.includes(p.date))
    .sort((a, b) => (a.date === b.date ? MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal) : a.date.localeCompare(b.date)));

  // Ouverture depuis une recette (bouton « Planifier »).
  useEffect(() => {
    if (params?.addRecipeId) {
      setForm({ initial: { date: todayStr, meal: 'Dîner', recipeId: params.addRecipeId, servings: params.servings } });
      clearParams();
    }
  }, [params, clearParams, todayStr]);

  function addWeekMissing() {
    const entries = weekEntries
      .map((p) => ({ recipe: recipeById.get(p.recipeId), servings: p.servings }))
      .filter((e) => e.recipe);
    if (entries.length === 0) {
      notify('Aucune recette planifiée cette semaine');
      return;
    }
    const groups = computeMissing(entries, state.stock, now);
    const recipeIds = [...new Set(entries.map((e) => e.recipe.id))];
    dispatch({ type: 'shopping/applyGroups', groups, recipeIds });
    notify(groups.length === 0 ? 'Rien à acheter pour ces recettes' : `${groups.length} article${groups.length > 1 ? 's' : ''} ajouté${groups.length > 1 ? 's' : ''} à la liste`);
  }

  const weekLabel = `${formatDateFr(days[0])} – ${formatDateFr(days[6])}`;

  return (
    <>
      <PageHeader
        title="Planning"
        subtitle="Les repas de la semaine."
        actions={
          <button type="button" className="btn primary" onClick={() => setForm({ initial: { date: days.includes(todayStr) ? todayStr : days[0], meal: 'Dîner' } })}>
            ➕ Planifier une recette
          </button>
        }
      />

      <div className="week-nav">
        <button type="button" className="btn ghost" onClick={() => setWeekOffset((w) => w - 1)} aria-label="Semaine précédente">←</button>
        <div className="week-label" aria-live="polite">
          <strong>{weekOffset === 0 ? 'Cette semaine' : weekOffset === 1 ? 'Semaine prochaine' : weekOffset === -1 ? 'Semaine passée' : 'Semaine'}</strong>
          <span className="muted small block">{weekLabel}</span>
        </div>
        <button type="button" className="btn ghost" onClick={() => setWeekOffset((w) => w + 1)} aria-label="Semaine suivante">→</button>
      </div>

      <div className="week-actions">
        <button type="button" className="btn ghost block" onClick={addWeekMissing} disabled={weekEntries.length === 0}>
          Ajouter les ingrédients manquants de la semaine à ma liste
        </button>
      </div>

      {weekEntries.length === 0 && (
        <EmptyState icon="📅" title="Aucun repas prévu cette semaine" text="Choisissez une recette et le jour du repas." />
      )}

      <ul className="day-list">
        {days.map((day) => {
          const dayEntries = weekEntries.filter((p) => p.date === day);
          const d = new Date(day.replace(/-/g, '/'));
          return (
            <li key={day}>
              <Card className={`day-card ${day === todayStr ? 'is-today' : ''}`}>
                <h3>
                  {d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                  {day === todayStr && <span className="badge badge-neutral">Aujourd’hui</span>}
                </h3>
                {dayEntries.length === 0 ? (
                  <p className="muted small">Rien de prévu.</p>
                ) : (
                  <ul className="plain-list">
                    {dayEntries.map((p) => {
                      const r = recipeById.get(p.recipeId);
                      return (
                        <li key={p.id} className="plan-row">
                          <div>
                            <span className="muted small">{p.meal} · {p.servings} pers.</span>
                            <strong className="block">{r ? `${r.emoji} ${r.title}` : 'Recette supprimée'}</strong>
                          </div>
                          <button type="button" className="btn ghost small-btn" onClick={() => setForm({ initial: p })}>
                            Modifier
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Card>
            </li>
          );
        })}
      </ul>

      {form && (
        <EntryForm
          initial={form.initial}
          recipes={state.recipes}
          onCancel={() => setForm(null)}
          onDelete={() => {
            dispatch({ type: 'plan/remove', id: form.initial.id });
            setForm(null);
            notify('Repas retiré du planning');
          }}
          onSave={(entry) => {
            if (form.initial.id) dispatch({ type: 'plan/update', entry });
            else dispatch({ type: 'plan/add', entry });
            setForm(null);
            notify(form.initial.id ? 'Repas modifié' : 'Recette planifiée');
          }}
        />
      )}
    </>
  );
}
