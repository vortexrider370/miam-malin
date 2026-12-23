import assert from 'node:assert/strict';
import { normalizeName, toBase, computeMissing, ingredientStatuses, allowedRecipes } from '../src/lib/matching.js';
import { reducer, itemTotal } from '../src/lib/reducer.js';
import { buildSeed, buildRecipes } from '../src/lib/seed.js';
import { isValidDateStr, expiryStatus, addDays, toDateStr } from '../src/lib/utils.js';

const now = new Date(2026, 11, 20, 12, 0, 0);
const t = toDateStr(now);

// Normalisation des noms
assert.equal(normalizeName('Œufs'), normalizeName('oeufs'));
assert.equal(normalizeName('Oeuf'), normalizeName('œufs'));
assert.equal(normalizeName('Huile d’olive'), normalizeName('huile d\'olive'));
assert.notEqual(normalizeName('Tomate'), normalizeName('Tomates concassées'));

// Conversions d'unités
assert.deepEqual(toBase(1, 'kg'), { qty: 1000, unit: 'g', family: 'masse' });
assert.deepEqual(toBase(0.5, 'L'), { qty: 500, unit: 'ml', family: 'volume' });

// Dates
assert.equal(isValidDateStr('2026-02-31'), false);
assert.equal(isValidDateStr('2026-12-20'), true);
assert.equal(isValidDateStr('20/12/2026'), false);
assert.equal(expiryStatus(addDays(t, -1), now).key, 'expired');
assert.equal(expiryStatus(addDays(t, 2), now).key, 'soon');
assert.equal(expiryStatus(addDays(t, 10), now).key, 'ok');
assert.equal(expiryStatus('', now).key, 'unknown');

// Stock insuffisant : 100 g de beurre ne couvrent pas 250 g
const recipes = buildRecipes();
const omelette = recipes.find((r) => r.id === 'omelette-herbes');
const stockSmall = [{ id: 'x', name: 'Beurre', quantity: 5, unit: 'g', category: 'autre', location: 'frigo', expiry: '' }];
const st = ingredientStatuses(omelette, 2, stockSmall, now).find((s) => s.name === 'Beurre');
assert.equal(st.status, 'partial');
assert.equal(st.missing.qty, 5);

// Lot périmé non compté
const stockExpired = [{ id: 'y', name: 'Lait', quantity: 1, unit: 'L', category: 'x', location: 'frigo', expiry: addDays(t, -2) }];
const lait = ingredientStatuses(omelette, 2, stockExpired, now).find((s) => s.name === 'Lait');
assert.equal(lait.status, 'missing');

// Mauvaise famille d'unité : 2 pièces de tomates ne couvrent pas 500 g
const stockPieces = [{ id: 'z', name: 'Tomates', quantity: 3, unit: 'pièce', category: 'x', location: 'frigo', expiry: '' }];
const tomates = ingredientStatuses(recipes.find((r) => r.id === 'pates-tomate-basilic'), 4, stockPieces, now).find((s) => s.name === 'Tomates');
assert.equal(tomates.status, 'missing');

// Pas de double comptage : deux recettes qui utilisent les mêmes œufs
const stock = [{ id: 'o', name: 'Œufs', quantity: 4, unit: 'pièce', category: 'x', location: 'frigo', expiry: '' }];
const groups = computeMissing(
  [{ recipe: omelette, servings: 2 }, { recipe: recipes.find((r) => r.id === 'riz-legumes-saute'), servings: 2 }],
  stock,
  now
);
const oeufs = groups.find((g) => g.name === 'Œufs');
// besoin total 4 + 2 = 6, dispo 4 => manque 2
assert.equal(oeufs.missing, 2);
assert.equal(oeufs.sources.reduce((s, x) => s + x.qty, 0), 2);

// Ajouts répétés : pas de doublon, la quantité reste celle du manque
let state = buildSeed(now);
state = { ...state, stock: [] };
const g1 = computeMissing([{ recipe: omelette, servings: 2 }], [], now);
state = reducer(state, { type: 'shopping/applyGroups', groups: g1, recipeIds: [omelette.id] });
const n1 = state.shopping.length;
const total1 = state.shopping.reduce((s, i) => s + itemTotal(i), 0);
state = reducer(state, { type: 'shopping/applyGroups', groups: g1, recipeIds: [omelette.id] });
assert.equal(state.shopping.length, n1, 'pas de doublon');
assert.equal(state.shopping.reduce((s, i) => s + itemTotal(i), 0), total1, 'quantité non doublée');

// Ajout manuel puis recette : fusion sur la même clé
state = reducer(state, { type: 'shopping/addManual', name: 'Beurre', quantity: 1, unit: 'kg' });
const beurre = state.shopping.find((i) => normalizeName(i.name) === 'beurre');
assert.equal(beurre.manualQty, 1000);
state = reducer(state, { type: 'shopping/applyGroups', groups: computeMissing([{ recipe: omelette, servings: 2 }], [], now), recipeIds: [omelette.id] });
assert.equal(state.shopping.filter((i) => normalizeName(i.name) === 'beurre').length, 1);
assert.equal(itemTotal(state.shopping.find((i) => normalizeName(i.name) === 'beurre')), 1010);

// Recette retirée du planning : ses sources disparaissent, et les articles à zéro aussi
state = reducer(state, { type: 'shopping/applyGroups', groups: [], recipeIds: [omelette.id] });
assert.equal(state.shopping.find((i) => normalizeName(i.name) === 'beurre').manualQty, 1000);
assert.equal(state.shopping.find((i) => normalizeName(i.name) === 'lait'), undefined);

// Suppression d'une recette : retirée du planning aussi
const s2 = reducer(buildSeed(now), { type: 'recipe/remove', id: 'omelette-herbes' });
assert.equal(s2.plan.some((p) => p.recipeId === 'omelette-herbes'), false);

// Préférences : végétarien et aliments à éviter
const vegOnly = allowedRecipes(recipes, { vegetarian: true, avoid: '' });
assert.ok(vegOnly.every((r) => r.vegetarian));
const noEgg = allowedRecipes(recipes, { vegetarian: false, avoid: 'oeuf' });
assert.ok(noEgg.every((r) => !r.ingredients.some((i) => normalizeName(i.name).includes('oeuf'))));

// Données de démonstration : chaque recette a des ingrédients et des étapes
for (const r of recipes) {
  assert.ok(r.ingredients.length >= 2 && r.steps.length >= 2, r.title);
}
console.log('OK : tous les tests logiques passent (' + recipes.length + ' recettes de démo).');
