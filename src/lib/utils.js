// Utilitaires génériques : identifiants, dates (fuseau local), formats d'affichage.

export const UNITS = ['pièce', 'g', 'kg', 'ml', 'L', 'autre'];
export const LOCATIONS = ['frigo', 'congélateur', 'placard'];
export const MEALS = ['Déjeuner', 'Dîner'];

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

// Date au format YYYY-MM-DD, calculée en heure locale (pas en UTC).
export function toDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDate(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// Refuse les dates qui n'existent pas (ex. 2026-02-31) et les années absurdes.
export function isValidDateStr(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = parseDate(s);
  if (Number.isNaN(d.getTime())) return false;
  const year = d.getFullYear();
  return toDateStr(d) === s && year >= 2000 && year <= 2100;
}

export function addDays(dateStr, n) {
  const d = parseDate(dateStr);
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}

// Nombre de jours entre aujourd'hui et la date (négatif = dépassée).
export function daysUntil(dateStr, now = new Date()) {
  const today = parseDate(toDateStr(now));
  return Math.round((parseDate(dateStr) - today) / 86400000);
}

export function formatDateFr(dateStr) {
  return parseDate(dateStr).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}

// Statut lisible d'une date limite. Le libellé porte l'information (pas seulement la couleur).
export function expiryStatus(dateStr, now = new Date()) {
  if (!dateStr) return { key: 'unknown', label: 'Date inconnue' };
  const n = daysUntil(dateStr, now);
  if (n < 0) return { key: 'expired', label: 'Périmé, à vérifier' };
  if (n === 0) return { key: 'soon', label: "À utiliser aujourd'hui" };
  if (n === 1) return { key: 'soon', label: 'À utiliser demain' };
  if (n <= 3) return { key: 'soon', label: `À utiliser dans ${n} jours` };
  return { key: 'ok', label: `Jusqu'au ${formatDateFr(dateStr)}` };
}

const fmt = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });

// Affichage : 1500 g -> "1,5 kg", 250 ml -> "250 ml", 2 pièce -> "2 pièces".
export function formatQty(qty, unit) {
  if (unit === 'g' && qty >= 1000) return `${fmt.format(qty / 1000)} kg`;
  if (unit === 'ml' && qty >= 1000) return `${fmt.format(qty / 1000)} L`;
  if (unit === 'pièce') return `${fmt.format(qty)} ${qty > 1 ? 'pièces' : 'pièce'}`;
  if (unit === 'autre') return `${fmt.format(qty)} unité(s)`;
  return `${fmt.format(qty)} ${unit}`;
}

export function formatNumber(n) {
  return fmt.format(n);
}

// Lecture d'un nombre saisi (accepte la virgule). Renvoie NaN si invalide.
export function parseNumber(value) {
  const cleaned = String(value).trim().replace(',', '.');
  if (cleaned === '') return NaN;
  return Number(cleaned);
}

export function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

export function round2(n) {
  return Math.round(n * 100) / 100;
}
