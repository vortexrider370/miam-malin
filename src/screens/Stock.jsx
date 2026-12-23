import { useEffect, useMemo, useState } from 'react';
import { PageHeader, Card, ConfirmDialog, EmptyState, ExpiryBadge } from '../components/ui.jsx';
import StockForm from '../components/StockForm.jsx';
import Scanner from '../components/Scanner.jsx';
import { expiryStatus, formatQty } from '../lib/utils.js';
import { CATEGORIES, categoryOf, normalizeCategoryId } from '../lib/catalog.js';
import { normalizeName } from '../lib/matching.js';

const SORT_ORDER = { expired: 0, soon: 1, ok: 2, unknown: 3 };

export default function Stock({ state, dispatch, notify, now, params, clearParams }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [soonOnly, setSoonOnly] = useState(Boolean(params?.soonOnly));
  const [form, setForm] = useState(null); // null | { initial }
  const [scannerOpen, setScannerOpen] = useState(false);
  const [confirm, setConfirm] = useState(null); // { kind, item }

  // Ouverture directe du formulaire depuis l'accueil.
  useEffect(() => {
    if (params?.openAdd) {
      setForm({ initial: null });
      clearParams();
    }
  }, [params, clearParams]);

  const items = useMemo(() => {
    const q = normalizeName(query);
    return state.stock
      .map((s) => ({ ...s, status: expiryStatus(s.expiry, now) }))
      .filter((s) => {
        if (q && !normalizeName(s.name).includes(q)) return false;
        if (category && normalizeCategoryId(s.category) !== category) return false;
        if (soonOnly && !['expired', 'soon'].includes(s.status.key)) return false;
        return true;
      })
      .sort((a, b) => {
        const d = SORT_ORDER[a.status.key] - SORT_ORDER[b.status.key];
        if (d !== 0) return d;
        return (a.expiry || '9999').localeCompare(b.expiry || '9999');
      });
  }, [state.stock, query, category, soonOnly, now]);


  function saveItem(item) {
    const isEdit = state.stock.some((s) => s.id === item.id);
    if (isEdit) {
      dispatch({ type: 'stock/update', item });
      notify('Aliment modifié');
    } else {
      dispatch({ type: 'stock/add', item });
      notify('Aliment ajouté au stock');
    }
    setForm(null);
  }

  function handleConfirm() {
    if (!confirm) return;
    if (confirm.kind === 'delete') {
      dispatch({ type: 'stock/remove', id: confirm.item.id });
      notify('Aliment supprimé');
    } else if (confirm.kind === 'consume') {
      dispatch({ type: 'stock/remove', id: confirm.item.id });
      notify('Marqué comme consommé');
    }
    setConfirm(null);
  }

  const hasFilters = query || category || soonOnly;

  return (
    <>
      <PageHeader
        title="Mon stock"
        subtitle={`${state.stock.length} aliment${state.stock.length > 1 ? 's' : ''} enregistré${state.stock.length > 1 ? 's' : ''}`}
        actions={
          <>
            <button type="button" className="btn ghost" onClick={() => setScannerOpen(true)}>
              📷 Scanner un produit
            </button>
            <button type="button" className="btn primary" onClick={() => setForm({ initial: null })}>
              ➕ Ajouter un aliment
            </button>
          </>
        }
      />

      <div className="filters">
        <div className="field grow">
          <label htmlFor="stock-search" className="sr-only">Rechercher un aliment</label>
          <input id="stock-search" type="search" placeholder="Rechercher un aliment" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="stock-cat" className="sr-only">Filtrer par catégorie</label>
          <select id="stock-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Toutes catégories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="chip" aria-pressed={soonOnly} onClick={() => setSoonOnly((v) => !v)}>
          ⏰ À utiliser bientôt
        </button>
      </div>

      {state.stock.length === 0 ? (
        <EmptyState icon="🧺" title="Votre stock est vide" text="Ajoutez ce que vous avez dans le frigo ou les placards. Cela prend quelques secondes.">
          <button type="button" className="btn primary" onClick={() => setForm({ initial: null })}>
            Ajouter un aliment
          </button>
        </EmptyState>
      ) : items.length === 0 ? (
        <EmptyState icon="🔍" title="Aucun aliment trouvé" text="Essayez un autre mot ou retirez un filtre.">
          {hasFilters && (
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setQuery('');
                setCategory('');
                setSoonOnly(false);
              }}
            >
              Effacer les filtres
            </button>
          )}
        </EmptyState>
      ) : (
        <ul className="stack-list">
          {items.map((s) => (
            <li key={s.id}>
              <Card as="article" className="stock-card">
                <div className="stock-main">
                  <h3>{s.name}</h3>
                  <p className="muted small">
                    {formatQty(s.quantity, s.unit)} · {categoryOf(s.category).label} · {s.location}
                  </p>
                  <ExpiryBadge status={s.status} />
                </div>
                <div className="stock-actions">
                  <button type="button" className="btn ghost small-btn" onClick={() => setForm({ initial: s })}>
                    Modifier
                  </button>
                  <button type="button" className="btn ghost small-btn" onClick={() => setConfirm({ kind: 'consume', item: s })}>
                    Consommé
                  </button>
                  <button type="button" className="btn danger-ghost small-btn" onClick={() => setConfirm({ kind: 'delete', item: s })}>
                    Supprimer
                  </button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {form && (
        <StockForm
          initial={form.initial}
          onSave={saveItem}
          onCancel={() => setForm(null)}
        />
      )}

      {scannerOpen && (
        <Scanner
          onClose={() => setScannerOpen(false)}
          onFound={(prefill) => {
            setScannerOpen(false);
            setForm({ initial: { ...prefill, quantity: 1, unit: 'pièce', location: 'frigo', expiry: '' } });
          }}
          onManual={(barcode) => {
            setScannerOpen(false);
            setForm({ initial: { name: '', quantity: 1, unit: 'pièce', category: 'autre', location: 'frigo', expiry: '', barcode } });
          }}
        />
      )}

      {confirm?.kind === 'delete' && (
        <ConfirmDialog
          title="Supprimer cet aliment ?"
          message={`« ${confirm.item.name} » sera retiré du stock. Cette action est définitive.`}
          confirmLabel="Supprimer"
          danger
          onConfirm={handleConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
      {confirm?.kind === 'consume' && (
        <ConfirmDialog
          title="Marquer comme consommé ?"
          message={`« ${confirm.item.name} » sera retiré du stock.`}
          confirmLabel="Consommé"
          onConfirm={handleConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </>
  );
}
