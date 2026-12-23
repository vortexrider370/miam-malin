// Logique de comparaison entre recettes, stock et liste de courses.
//
// Règles (volontairement simples et prévisibles) :
// 1. Nom : on compare les noms après normalisation. Minuscules, accents retirés,
//    ponctuation remplacée par des espaces, "œ" écrit "oe", et un "s" ou "x" final
//    retiré sur les mots de plus de 3 lettres. "Oeufs" = "œufs" = "oeuf".
//    Pas de correspondance floue : "Tomate" et "Tomates concassées" ne se rencontrent pas.
// 2. Unité : les unités sont converties dans une unité de base par famille.
//    masse : g, kg -> g. volume : ml, L -> ml. pièce -> pièce. autre -> autre (non convertible).
//    Une quantité de famille différente n'est jamais comptée comme disponible.
// 3. Stock périmé : un aliment dont la date limite est dépassée n'est pas compté.
// 4. Disponibilité : somme des quantités compatibles de tous les lots du même nom.
// 5. Manquant : besoin - disponible, plafonné à 0. Plusieurs recettes sont additionnées
//    avant la comparaison, pour ne pas compter deux fois le même stock.

import { expiryStatus, round2 } from './utils.js';

const FAMILIES = {
  g: { family: 'masse', factor: 1, base: 'g' },
  kg: { family: 'masse', factor: 1000, base: 'g' },
  ml: { family: 'volume', factor: 1, base: 'ml' },
  L: { family: 'volume', factor: 1000, base: 'ml' },
  pièce: { family: 'piece', factor: 1, base: 'pièce' },
  autre: { family: 'autre', factor: 1, base: 'autre' },
};

export function toBase(qty, unit) {
  const u = FAMILIES[unit] || FAMILIES.autre;
  return { qty: qty * u.factor, unit: u.base, family: u.family };
}

export function normalizeName(name) {
  return String(name)
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (w.length > 3 && (w.endsWith('s') || w.endsWith('x')) ? w.slice(0, -1) : w))
    .join(' ');
}

export function ingredientKey(name, unit) {
  return `${normalizeName(name)}|${toBase(1, unit).family}`;
}

// Quantité disponible en stock (unité de base), lots périmés exclus.
export function availableBase(name, family, stock, now = new Date()) {
  const key = normalizeName(name);
  return stock
    .filter((s) => {
      if (normalizeName(s.name) !== key) return false;
      if (toBase(1, s.unit).family !== family) return false;
      return expiryStatus(s.expiry, now).key !== 'expired';
    })
    .reduce((sum, s) => sum + toBase(s.quantity, s.unit).qty, 0);
}

// Statut de chaque ingrédient d'une recette, pour un nombre de portions donné.
export function ingredientStatuses(recipe, servings, stock, now = new Date()) {
  return recipe.ingredients.map((ing) => {
    const scaled = (ing.quantity * servings) / recipe.servings;
    const need = toBase(scaled, ing.unit);
    const have = availableBase(ing.name, need.family, stock, now);
    const missing = Math.max(0, need.qty - have);
    let status = 'ok';
    if (missing > 0) status = have > 0 ? 'partial' : 'missing';
    return {
      name: ing.name,
      need: { qty: round2(need.qty), unit: need.unit },
      have: { qty: round2(have), unit: need.unit },
      missing: { qty: round2(missing), unit: need.unit },
      status,
    };
  });
}

// Nombre d'ingrédients à acheter pour une recette (0 = réalisable avec le stock).
export function missingCount(recipe, stock, now = new Date()) {
  return ingredientStatuses(recipe, recipe.servings, stock, now).filter((i) => i.status !== 'ok').length;
}

// Ingrédients manquants pour un ensemble de recettes planifiées, regroupés par ingrédient.
// entries : [{ recipe, servings }]. Renvoie des groupes prêts pour la liste de courses,
// avec la part attribuée à chaque recette.
export function computeMissing(entries, stock, now = new Date()) {
  const needs = new Map();
  for (const { recipe, servings } of entries) {
    for (const ing of recipe.ingredients) {
      const b = toBase((ing.quantity * servings) / recipe.servings, ing.unit);
      const key = ingredientKey(ing.name, ing.unit);
      let g = needs.get(key);
      if (!g) {
        g = { key, name: ing.name, unit: b.unit, family: b.family, need: 0, parts: new Map() };
        needs.set(key, g);
      }
      g.need += b.qty;
      const part = g.parts.get(recipe.id) || { recipeId: recipe.id, title: recipe.title, need: 0 };
      part.need += b.qty;
      g.parts.set(recipe.id, part);
    }
  }

  const groups = [];
  for (const g of needs.values()) {
    const have = availableBase(g.name, g.family, stock, now);
    const missing = Math.max(0, g.need - have);
    if (missing <= 0) continue;
    groups.push({
      key: g.key,
      name: g.name,
      unit: g.unit,
      missing: round2(missing),
      sources: [...g.parts.values()].map((p) => ({
        recipeId: p.recipeId,
        title: p.title,
        qty: round2((missing * p.need) / g.need),
      })),
    });
  }
  return groups;
}

// Recettes autorisées selon les préférences (végétarien, aliments à éviter).
export function allowedRecipes(recipes, prefs) {
  const avoid = String(prefs.avoid || '')
    .split(',')
    .map(normalizeName)
    .filter(Boolean);
  return recipes.filter((r) => {
    if (prefs.vegetarian && !r.vegetarian) return false;
    if (avoid.length === 0) return true;
    return !r.ingredients.some((ing) => {
      const n = normalizeName(ing.name);
      return avoid.some((a) => n.includes(a));
    });
  });
}
