// Toutes les modifications de données passent par ce réducteur (fonctions pures).

import { uid } from './utils.js';
import { toBase, ingredientKey } from './matching.js';
import { buildSeed, buildEmpty } from './seed.js';

export function itemTotal(item) {
  return item.manualQty + Object.values(item.sources).reduce((sum, s) => sum + s.qty, 0);
}

// Applique des groupes d'ingrédients manquants à la liste.
// Les contributions précédentes des recettes concernées sont remplacées (pas additionnées),
// ce qui évite les doublons lors d'ajouts répétés.
function applyGroups(items, groups, recipeIds) {
  const ids = new Set(recipeIds);
  const next = items.map((i) => {
    const sources = { ...i.sources };
    for (const id of ids) delete sources[id];
    return { ...i, sources };
  });

  for (const g of groups) {
    const idx = next.findIndex((i) => i.key === g.key);
    const newSources = {};
    for (const s of g.sources) newSources[s.recipeId] = { title: s.title, qty: s.qty };
    if (idx >= 0) {
      next[idx] = { ...next[idx], sources: { ...next[idx].sources, ...newSources } };
    } else {
      next.push({
        id: uid(),
        key: g.key,
        name: g.name,
        unit: g.unit,
        manualQty: 0,
        sources: newSources,
        checked: false,
      });
    }
  }
  return next.filter((i) => itemTotal(i) > 0);
}

export function reducer(state, action) {
  switch (action.type) {
    case 'stock/add':
      return { ...state, stock: [action.item, ...state.stock] };
    case 'stock/update':
      return { ...state, stock: state.stock.map((s) => (s.id === action.item.id ? action.item : s)) };
    case 'stock/remove':
      return { ...state, stock: state.stock.filter((s) => s.id !== action.id) };

    case 'recipe/remove':
      return {
        ...state,
        recipes: state.recipes.filter((r) => r.id !== action.id),
        plan: state.plan.filter((p) => p.recipeId !== action.id),
      };

    case 'shopping/applyGroups':
      return { ...state, shopping: applyGroups(state.shopping, action.groups, action.recipeIds) };

    case 'shopping/addManual': {
      const base = toBase(action.quantity, action.unit);
      const key = ingredientKey(action.name, action.unit);
      const idx = state.shopping.findIndex((i) => i.key === key);
      if (idx >= 0) {
        const shopping = state.shopping.map((i, n) =>
          n === idx ? { ...i, manualQty: i.manualQty + base.qty, checked: false } : i
        );
        return { ...state, shopping };
      }
      const item = {
        id: uid(),
        key,
        name: action.name.trim(),
        unit: base.unit,
        manualQty: base.qty,
        sources: {},
        checked: false,
      };
      return { ...state, shopping: [...state.shopping, item] };
    }

    case 'shopping/update': {
      // La quantité saisie est le total ; la part issue des recettes est conservée.
      const shopping = state.shopping
        .map((i) => {
          if (i.id !== action.id) return i;
          const fromRecipes = Object.values(i.sources).reduce((sum, s) => sum + s.qty, 0);
          return {
            ...i,
            name: action.name.trim(),
            manualQty: Math.max(0, action.total - fromRecipes),
          };
        })
        .filter((i) => itemTotal(i) > 0);
      return { ...state, shopping };
    }

    case 'shopping/toggle':
      return {
        ...state,
        shopping: state.shopping.map((i) => (i.id === action.id ? { ...i, checked: !i.checked } : i)),
      };
    case 'shopping/remove':
      return { ...state, shopping: state.shopping.filter((i) => i.id !== action.id) };
    case 'shopping/clearAll':
      return { ...state, shopping: [] };
    case 'shopping/clearBought':
      return { ...state, shopping: state.shopping.filter((i) => !i.checked) };

    case 'plan/add':
      return { ...state, plan: [...state.plan, action.entry] };
    case 'plan/update':
      return { ...state, plan: state.plan.map((p) => (p.id === action.entry.id ? action.entry : p)) };
    case 'plan/remove':
      return { ...state, plan: state.plan.filter((p) => p.id !== action.id) };

    case 'prefs/update':
      return { ...state, prefs: { ...state.prefs, ...action.prefs } };

    case 'data/resetDemo':
      return buildSeed(new Date());
    case 'data/wipe':
      return buildEmpty();

    default:
      return state;
  }
}

