import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/npm-tools/node_modules/playwright/index.js');
import { signUp } from './e2e-helpers.mjs';

const base = 'http://localhost:4173/app.html';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };

await page.goto(base);
ok(await page.isVisible('#auth-pseudo'), 'Écran de connexion affiché sans session');
await signUp(page, 'Léa', 'secret1');
ok(await page.isVisible('h1:has-text("!")'), 'Création de compte ouvre l’accueil');

// Déconnexion depuis le profil
await page.click('nav >> text=Profil');
await page.click('button:has-text("Se déconnecter")');
ok(await page.isVisible('#auth-pseudo'), 'Déconnexion ramène à l’écran de connexion');

// Mauvais mot de passe
await page.click('button:has-text("J’ai déjà un compte")');
await page.fill('#auth-pseudo', 'Léa');
await page.fill('#auth-password', 'mauvais');
await page.click('button:has-text("Se connecter")');
await page.waitForSelector('text=Pseudo ou mot de passe incorrect.', { timeout: 10000 });
ok(true, 'Mauvais mot de passe refusé avec message générique');

// Bon mot de passe, pseudo insensible à la casse
await page.fill('#auth-pseudo', 'léa');
await page.fill('#auth-password', 'secret1');
await page.click('button:has-text("Se connecter")');
await page.waitForSelector('h1:has-text("!")');
ok(true, 'Connexion avec le bon mot de passe');

// Données isolées par compte : un deuxième compte repart de zéro en stock vide
await page.click('nav >> text=Profil');
await page.click('button:has-text("Se déconnecter")');
await page.click('button:has-text("Nouveau compte")');
await page.fill('#auth-pseudo', 'Marc');
await page.fill('#auth-password', 'autre123');
await page.fill('#auth-confirm', 'autre123');
await page.click('button:has-text("Créer mon compte")');
await page.waitForSelector('h1:has-text("!")');
await page.click('nav >> text=Profil');
await page.click('text=Effacer toutes mes données');
await page.click('.modal-foot button:has-text("Tout effacer")');
await page.waitForSelector('text=Données effacées');
await page.click('nav >> text=Mon stock');
ok(await page.isVisible('text=Votre stock est vide'), 'Le second compte a bien son propre stock');

// Le premier compte garde ses données
await page.click('nav >> text=Profil');
await page.click('button:has-text("Se déconnecter")');
await page.fill('#auth-pseudo', 'Léa');
await page.fill('#auth-password', 'secret1');
await page.click('button:has-text("Se connecter")');
await page.waitForSelector('h1:has-text("!")');
await page.click('nav >> text=Mon stock');
ok(await page.isVisible('h3:has-text("Oeufs"), h3:has-text("Œufs")'), 'Le compte de Léa retrouve son stock');

// Pseudo déjà pris
await page.click('nav >> text=Profil');
await page.click('button:has-text("Se déconnecter")');
await page.click('button:has-text("Nouveau compte")');
await page.fill('#auth-pseudo', 'LÉA');
await page.fill('#auth-password', 'autre999');
await page.fill('#auth-confirm', 'autre999');
await page.click('button:has-text("Créer mon compte")');
await page.waitForSelector('text=Ce pseudo est déjà utilisé', { timeout: 10000 });
ok(true, 'Pseudo déjà utilisé refusé');

await browser.close();
