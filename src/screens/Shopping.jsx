import { useState } from 'react';
import { PageHeader, Card, ConfirmDialog, EmptyState, Modal } from '../components/ui.jsx';
import StockForm from '../components/StockForm.jsx';
import { itemTotal } from '../lib/reducer.js';
import { formatQty, parseNumber, UNITS } from '../lib/utils.js';
import { toBase } from '../lib/matching.js';

const UNIT_OPTIONS_BY_FAMILY = {
  masse: ['g', 'kg'],
  volume: ['ml', 'L'],
  piece: ['pièce'],
  autre: ['autre'],
};

function ItemEditor({ item, onSave, onCancel }) {
  const base = toBase(1, item.unit);
  const [name, setName] = useState(item.name);
  const [qty, setQty] = useState(String(itemTotal(item)));
  const [unit, setUnit] = useState(item.unit);
  const [error, setError] = useState('');
  const options = UNIT_OPTIONS_BY_FAMILY[base.family] || [item.unit];

  function submit(e) {
    e.preventDefault();
    const q = parseNumber(qty);
    if (!name.trim()) return setError('Indiquez le nom de l’article.');
    if (Number.isNaN(q) || q < 0) return setError('Indiquez une quantité positive.');
    onSave({ id: item.id, name, total: toBase(q, unit).qty });
  }

  return (
    <Modal
      title="Modifier l’article"
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="btn ghost" onClick={onCancel}>Annuler</button>
          <button type="submit" form="item-form" className="btn primary">Enregistrer</button>
        </>
      }
    >
      <form id="item-form" className="form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="ie-name">Nom</label>
          <input id="ie-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="row">
          <div className="field">
            <label htmlFor="ie-qty">Quantité</label>
            <input id="ie-qty" inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="ie-unit">Unité</label>
            <select id="ie-unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
              {options.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </form>
    </Modal>
  );
}

export default function Shopping({ state, dispatch, notify, go, now }) {
  const [name, setName] = useState('');
  const [qty, setQty] = useState('1');
  const [unit, setUnit] = useState('pièce');
  const [formError, setFormError] = useState('');
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null); // 'clearAll' | 'clearBought'
  const [toStock, setToStock] = useState(null); // item en cours d'ajout au stock

  const toBuy = state.shopping.filter((i) => !i.checked);
  const bought = state.shopping.filter((i) => i.checked);

  function addManual(e) {
    e.preventDefault();
    const q = parseNumber(qty);
    if (!name.trim()) return setFormError('Indiquez le nom de l’article.');
    if (Number.isNaN(q) || q <= 0) return setFormError('Indiquez une quantité supérieure à 0.');
    setFormError('');
    dispatch({ type: 'shopping/addManual', name, quantity: q, unit });
    notify(`« ${name.trim()} » ajouté à la liste`);
    setName('');
    setQty('1');
  }

  function renderItem(item) {
    const total = itemTotal(item);
    const sources = Object.values(item.sources);
    return (
      <li key={item.id} className={`shop-item ${item.checked ? 'is-checked' : ''}`}>
        <label className="shop-check">
          <input type="checkbox" checked={item.checked} onChange={() => dispatch({ type: 'shopping/toggle', id: item.id })} />
          <span>
            <strong>{item.name}</strong>
            <span className="muted"> · {formatQty(total, item.unit)}</span>
            {sources.length > 0 && (
              <span className="small muted block">
                Pour : {sources.map((s) => s.title).join(', ')}
              </span>
            )}
          </span>
        </label>
        <div className="shop-actions">
          {item.checked && (
            <button type="button" className="btn primary small-btn" onClick={() => setToStock(item)}>
              Ajouter au stock
            </button>
          )}
          <button type="button" className="btn ghost small-btn" onClick={() => setEditing(item)}>
            Modifier
          </button>
          <button
            type="button"
            className="btn danger-ghost small-btn"
            onClick={() => {
              dispatch({ type: 'shopping/remove', id: item.id });
              notify('Article supprimé');
            }}
          >
            Supprimer
          </button>
        </div>
      </li>
    );
  }

  return (
    <>
      <PageHeader
        title="Liste de courses"
        subtitle={`${toBuy.length} à acheter · ${bought.length} acheté${bought.length > 1 ? 's' : ''}`}
        actions={
          state.shopping.length > 0 && (
            <button type="button" className="btn danger-ghost" onClick={() => setConfirm('clearAll')}>
              Vider la liste
            </button>
          )
        }
      />

      <Card>
        <form className="form" onSubmit={addManual} noValidate>
          <h2>Ajouter un article</h2>
          <div className="field">
            <label htmlFor="sh-name">Nom de l’article</label>
            <input id="sh-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="ex. Café" />
          </div>
          <div className="row">
            <div className="field">
              <label htmlFor="sh-qty">Quantité</label>
              <input id="sh-qty" inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="sh-unit">Unité</label>
              <select id="sh-unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
                {UNITS.map((u) => (
                  <option key={u} value={u}>{u === 'autre' ? 'Autre' : u}</option>
                ))}
              </select>
            </div>
          </div>
          {formError && <p className="error" role="alert">{formError}</p>}
          <button type="submit" className="btn primary block">Ajouter à la liste</button>
        </form>
      </Card>

      {state.shopping.length === 0 ? (
        <EmptyState icon="🛒" title="Votre liste est vide" text="Ouvrez une recette et choisissez « Ajouter les ingrédients manquants », ou ajoutez un article ci-dessus.">
          <button type="button" className="btn ghost" onClick={() => go('recipes')}>Voir les recettes</button>
        </EmptyState>
      ) : (
        <>
          <h2 className="section-title">À acheter</h2>
          {toBuy.length === 0 ? (
            <p className="muted">Tout est coché. Pensez à ajouter les achats à votre stock.</p>
          ) : (
            <ul className="stack-list">{toBuy.map(renderItem)}</ul>
          )}

          {bought.length > 0 && (
            <>
              <div className="card-head">
                <h2 className="section-title">Achetés</h2>
                <button type="button" className="link-btn" onClick={() => setConfirm('clearBought')}>
                  Retirer les achetés
                </button>
              </div>
              <ul className="stack-list">{bought.map(renderItem)}</ul>
            </>
          )}
        </>
      )}

      {editing && (
        <ItemEditor
          item={editing}
          onCancel={() => setEditing(null)}
          onSave={(payload) => {
            dispatch({ type: 'shopping/update', ...payload });
            setEditing(null);
            notify('Article modifié');
          }}
        />
      )}

      {toStock && (
        <StockForm
          initial={{
            name: toStock.name,
            quantity: itemTotal(toStock),
            unit: toStock.unit,
            category: 'autre',
            location: 'frigo',
            expiry: '',
          }}
          onCancel={() => setToStock(null)}
          onSave={(item) => {
            dispatch({ type: 'stock/add', item });
            dispatch({ type: 'shopping/remove', id: toStock.id });
            setToStock(null);
            notify(`« ${item.name} » ajouté au stock`);
          }}
        />
      )}

      {confirm === 'clearAll' && (
        <ConfirmDialog
          title="Vider toute la liste ?"
          message="Tous les articles seront retirés, y compris ceux non cochés."
          confirmLabel="Vider la liste"
          danger
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            dispatch({ type: 'shopping/clearAll' });
            setConfirm(null);
            notify('Liste vidée');
          }}
        />
      )}
      {confirm === 'clearBought' && (
        <ConfirmDialog
          title="Retirer les articles achetés ?"
          message={`${bought.length} article${bought.length > 1 ? 's' : ''} coché${bought.length > 1 ? 's' : ''} sera retiré de la liste.`}
          confirmLabel="Retirer"
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            dispatch({ type: 'shopping/clearBought' });
            setConfirm(null);
            notify('Articles achetés retirés');
          }}
        />
      )}
    </>
  );
}
