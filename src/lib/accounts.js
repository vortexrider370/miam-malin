// Comptes locaux : pseudo + mot de passe, stockés sur cet appareil uniquement.
// Le mot de passe n'est jamais enregistré en clair : on conserve un hachage PBKDF2 (SHA-256)
// avec un sel aléatoire propre à chaque compte.
// Limites : pas de synchronisation entre appareils, pas de récupération de mot de passe,
// et quiconque a accès au navigateur peut supprimer le compte. Pour une vraie connexion
// partout, il faudra un service serveur (voir README).

import { uid } from './utils.js';

const ACCOUNTS_KEY = 'frigo-fute-accounts';
const SESSION_KEY = 'frigo-fute-session';
const ITERATIONS = 200000;

export class AccountError extends Error {}

export const dataKey = (accountId) => `frigo-fute-data:${accountId}`;

function readAccounts() {
  try {
    const list = JSON.parse(window.localStorage.getItem(ACCOUNTS_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeAccounts(list) {
  window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
}

function bytesToBase64(bytes) {
  let s = '';
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s);
}

function base64ToBytes(b64) {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

async function derive(password, saltB64) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new AccountError('Ce navigateur ne peut pas protéger le mot de passe. Ouvrez l’application en HTTPS ou sur localhost.');
  }
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: base64ToBytes(saltB64), iterations: ITERATIONS, hash: 'SHA-256' },
    key,
    256
  );
  return bytesToBase64(new Uint8Array(bits));
}

export function normalizePseudo(pseudo) {
  return String(pseudo || '').trim().replace(/\s+/g, ' ');
}

export async function createAccount(pseudo, password) {
  const name = normalizePseudo(pseudo);
  if (name.length < 2) throw new AccountError('Le pseudo doit faire au moins 2 caractères.');
  if (name.length > 30) throw new AccountError('Le pseudo ne doit pas dépasser 30 caractères.');
  if (password.length < 6) throw new AccountError('Le mot de passe doit faire au moins 6 caractères.');

  const accounts = readAccounts();
  if (accounts.some((a) => a.name.toLowerCase() === name.toLowerCase())) {
    throw new AccountError('Ce pseudo est déjà utilisé sur cet appareil.');
  }

  const salt = bytesToBase64(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await derive(password, salt);
  const account = { id: uid(), name, salt, hash, createdAt: Date.now() };
  writeAccounts([...accounts, account]);
  window.localStorage.setItem(SESSION_KEY, account.id);
  return account;
}

export async function login(pseudo, password) {
  const name = normalizePseudo(pseudo).toLowerCase();
  const account = readAccounts().find((a) => a.name.toLowerCase() === name);
  // Même message si le pseudo n'existe pas ou si le mot de passe est faux.
  const wrong = new AccountError('Pseudo ou mot de passe incorrect.');
  if (!account) throw wrong;
  const hash = await derive(password, account.salt);
  if (hash !== account.hash) throw wrong;
  window.localStorage.setItem(SESSION_KEY, account.id);
  return account;
}

export function getCurrentAccount() {
  const id = window.localStorage.getItem(SESSION_KEY);
  return readAccounts().find((a) => a.id === id) || null;
}

export function logout() {
  window.localStorage.removeItem(SESSION_KEY);
}

export function deleteAccount(accountId) {
  writeAccounts(readAccounts().filter((a) => a.id !== accountId));
  window.localStorage.removeItem(dataKey(accountId));
  logout();
}
