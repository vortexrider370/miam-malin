import { useMemo, useState } from 'react';
import { Modal } from './ui.jsx';
import { LOCATIONS, UNITS, isValidDateStr, parseNumber, uid } from '../lib/utils.js';
import { CATEGORIES, categoryOf, normalizeCategoryId, searchFoods } from '../lib/catalog.js';

// Formulaire d'ajout / modification d'un aliment du stock.
// Le nom se choisit dans le catalogue (recherche ou rayon), ou se tape librement.
export default function StockForm({ initial, onSave, onCancel }) {
  const isEdit = Boolean(initial && initial.id);
  const [values, setValues] = useState(() => ({
    name: initial?.name ?? '',
    quantity: initial?.quantity != null ? String(initial.quantity) : '1',
    unit: initial?.unit ?? 'pièce',
    category: normalizeCategoryId(initial?.category ?? 'autre'),
    location: initial?.location ?? 'frigo',
    expiry: initial?.expiry ?? '',
  }));
  const [errors, setErrors] = useState({});
  const [browseId, setBrowseId] = useState(() => normalizeCategoryId(initial?.category ?? 'autre'));
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = useMemo(() => (showSuggestions ? searchFoods(values.name, 8) : []), [values.name, showSuggestions]);
  const browseCategory = categoryOf(browseId);

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  // Choisir un aliment du catalogue : nom, rayon et unité sont renseignés.
  function pick(name, categoryId) {
    const cat = categoryOf(categoryId);
    setValues((v) => ({ ...v, name, category: cat.id, unit: cat.unit }));
    setBrowseId(cat.id);
    setShowSuggestions(false);
    setErrors((e) => ({ ...e, name: undefined }));
  }

  function submit(e) {
    e.preventDefault();
    const next = {};
    const name = values.name.trim();
    const quantity = parseNumber(values.quantity);
    if (!name) next.name = 'Indiquez le nom de l’aliment.';
    if (Number.isNaN(quantity)) next.quantity = 'Indiquez une quantité en chiffres.';
    else if (quantity < 0) next.quantity = 'La quantité ne peut pas être négative.';
    if (values.expiry && !isValidDateStr(values.expiry)) next.expiry = 'Cette date n’existe pas. Vérifiez-la.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSave({
      id: isEdit ? initial.id : uid(),
      name,
      quantity,
      unit: values.unit,
      category: values.category,
      location: values.location,
      expiry: values.expiry,
    });
  }

  return (
    <Modal
      title={isEdit ? 'Modifier l’aliment' : 'Ajouter un aliment'}
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="btn ghost" onClick={onCancel}>
            Annuler
          </button>
          <button type="submit" form="stock-form" className="btn primary">
            Enregistrer
          </button>
        </>
      }
    >
      <form id="stock-form" className="form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="sf-name">Nom de l’aliment</label>
          <input
            id="sf-name"
            value={values.name}
            onChange={(e) => {
              setValues((v) => ({ ...v, name: e.target.value }));
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder="ex. Pomme, Cumin, Saumon…"
            autoComplete="off"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'sf-name-err' : 'sf-name-hint'}
            autoFocus
          />
          {suggestions.length > 0 && (
            <ul className="suggestions" aria-label="Suggestions du catalogue">
              {suggestions.map((s) => (
                <li key={`${s.category.id}-${s.name}`}>
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(s.name, s.category.id)}>
                    <span aria-hidden="true">{s.category.emoji}</span> {s.name}
                    <span className="muted small"> · {s.category.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {errors.name ? (
            <p id="sf-name-err" className="error">
              {errors.name}
            </p>
          ) : (
            <p id="sf-name-hint" className="hint">
              Tapez le début du nom, ou choisissez par rayon ci-dessous.
            </p>
          )}
        </div>

        <div className="field">
          <span className="field-title">Choisir par rayon</span>
          <div className="rayon-chips" role="group" aria-label="Rayons">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className="chip"
                aria-pressed={browseId === c.id}
                onClick={() => setBrowseId(c.id)}
              >
                <span aria-hidden="true">{c.emoji}</span> {c.label}
              </button>
            ))}
          </div>
          <div className="rayon-items" aria-label={`Aliments : ${browseCategory.label}`}>
            {browseCategory.items.map((name) => (
              <button
                key={name}
                type="button"
                className={`rayon-item ${values.name === name ? 'is-selected' : ''}`}
                onClick={() => pick(name, browseCategory.id)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="row">
          <div className="field">
            <label htmlFor="sf-qty">Quantité</label>
            <input
              id="sf-qty"
              inputMode="decimal"
              value={values.quantity}
              onChange={set('quantity')}
              aria-invalid={Boolean(errors.quantity)}
              aria-describedby={errors.quantity ? 'sf-qty-err' : undefined}
            />
            {errors.quantity && (
              <p id="sf-qty-err" className="error">
                {errors.quantity}
              </p>
            )}
          </div>
          <div className="field">
            <label htmlFor="sf-unit">Unité</label>
            <select id="sf-unit" value={values.unit} onChange={set('unit')}>
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {u === 'autre' ? 'Autre' : u}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="row">
          <div className="field">
            <label htmlFor="sf-cat">Rayon</label>
            <select id="sf-cat" value={values.category} onChange={set('category')}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="sf-loc">Emplacement</label>
            <select id="sf-loc" value={values.location} onChange={set('location')}>
              {LOCATIONS.map((l) => (
                <option key={l} value={l}>
                  {l.charAt(0).toUpperCase() + l.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="sf-expiry">Date limite (facultative)</label>
          <input
            id="sf-expiry"
            type="date"
            value={values.expiry}
            onChange={set('expiry')}
            aria-invalid={Boolean(errors.expiry)}
            aria-describedby={errors.expiry ? 'sf-expiry-err' : 'sf-expiry-hint'}
          />
          {errors.expiry ? (
            <p id="sf-expiry-err" className="error">
              {errors.expiry}
            </p>
          ) : (
            <p id="sf-expiry-hint" className="hint">
              Laissez vide si vous ne la connaissez pas.
            </p>
          )}
        </div>
      </form>
    </Modal>
  );
}
