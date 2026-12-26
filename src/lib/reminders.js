// Rappels de péremption (fonction Premium).
// Règles : un article est signalé le jour même ou la veille de sa date limite,
// seulement s'il reste une quantité. Un seul rappel par jour.
import { daysUntil, toDateStr } from './utils.js';

export function itemsToRemind(stock, now = new Date()) {
  return stock.filter((s) => s.expiry && Number(s.quantity) > 0 && [0, 1].includes(daysUntil(s.expiry, now)));
}

export function reminderMessage(items) {
  const names = items.map((s) => s.name);
  const shown = names.slice(0, 3).join(', ');
  const rest = names.length > 3 ? ` et ${names.length - 3} autre(s)` : '';
  return `À utiliser bientôt : ${shown}${rest}.`;
}

// Un rappel est dû si la fonction est active, qu'il n'a pas déjà été envoyé aujourd'hui et qu'il y a des articles.
export function reminderDue(prefs, stock, now = new Date()) {
  if (prefs.plan !== 'premium' || !prefs.rappels) return null;
  if (prefs.lastReminderDay === toDateStr(now)) return null;
  const items = itemsToRemind(stock, now);
  return items.length > 0 ? items : null;
}

export function notificationsSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}
