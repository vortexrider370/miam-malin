import assert from 'node:assert/strict';
import { itemsToRemind, reminderMessage, reminderDue } from '../src/lib/reminders.js';
import { toDateStr, addDays } from '../src/lib/utils.js';

const now = new Date(2026, 11, 24, 12, 0, 0);
const d = (n) => addDays(toDateStr(now), n);
const stock = [
  { id: 'a', name: 'Lait', quantity: 1, expiry: d(0) },      // aujourd'hui : oui
  { id: 'b', name: 'Jambon', quantity: 100, expiry: d(1) },  // demain : oui
  { id: 'c', name: 'Beurre', quantity: 250, expiry: d(2) },  // dans 2 jours : non
  { id: 'e', name: 'Yaourt', quantity: 0, expiry: d(0) },    // quantité nulle : non
  { id: 'f', name: 'Vieux', quantity: 2, expiry: d(-1) },    // périmé : non
  { id: 'g', name: 'Sans date', quantity: 1, expiry: '' },   // pas de date : non
];

assert.deepEqual(itemsToRemind(stock, now).map((s) => s.id), ['a', 'b']);
assert.equal(reminderMessage(itemsToRemind(stock, now)), 'À utiliser bientôt : Lait, Jambon.');

const many = [1, 2, 3, 4].map((i) => ({ id: String(i), name: 'X' + i, quantity: 1, expiry: d(0) }));
assert.equal(reminderMessage(many), 'À utiliser bientôt : X1, X2, X3 et 1 autre(s).');

// Gratuit : aucun rappel, même si la préférence est cochée
assert.equal(reminderDue({ plan: 'gratuit', rappels: true }, stock, now), null);
// Premium mais rappels désactivés
assert.equal(reminderDue({ plan: 'premium', rappels: false }, stock, now), null);
// Premium actif : rappel dû
assert.equal(reminderDue({ plan: 'premium', rappels: true }, stock, now).length, 2);
// Déjà envoyé aujourd'hui : pas de second rappel
assert.equal(reminderDue({ plan: 'premium', rappels: true, lastReminderDay: toDateStr(now) }, stock, now), null);
// Premium, rien à signaler
assert.equal(reminderDue({ plan: 'premium', rappels: true }, [], now), null);

console.log('PASS reminders');
