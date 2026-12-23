import { signUp } from './e2e-helpers.mjs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/npm-tools/node_modules/playwright/index.js');
const base = 'http://localhost:4173/app.html';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) process.exitCode = 1; };

await page.goto(base);
await signUp(page);
await page.waitForSelector('h1');
ok((await page.textContent('h1')).includes('!'), 'Accueil affiché avec message de bienvenue');
await page.screenshot({ path: '/home/claude/frigo-fute/tests/01-accueil.png', fullPage: true });

// Ajout d'un aliment : validation puis succès
await page.click('.quick >> text=Ajouter un aliment');
await page.click('button:has-text("Enregistrer")');
ok(await page.isVisible('text=Indiquez le nom de l’aliment.'), 'Nom obligatoire refusé');
await page.fill('#sf-name', 'Fromage blanc');
await page.fill('#sf-qty', '-3');
await page.click('button:has-text("Enregistrer")');
ok(await page.isVisible('text=ne peut pas être négative'), 'Quantité négative refusée');
await page.fill('#sf-qty', '2');
// Le champ date natif refuse déjà 2026-02-31 : on vérifie le garde-fou via la valeur forcée.
await page.$eval('#sf-expiry', (el) => { el.type = 'text'; });
await page.fill('#sf-expiry', '2026-02-31');
await page.click('button:has-text("Enregistrer")');
ok(await page.isVisible('text=Cette date n’existe pas'), 'Date invalide refusée');
await page.$eval('#sf-expiry', (el) => { el.type = 'date'; });
await page.fill('#sf-expiry', '');
await page.click('button:has-text("Enregistrer")');
await page.waitForSelector('text=Aliment ajouté au stock');
ok(await page.isVisible('text=Fromage blanc'), 'Aliment ajouté visible dans le stock');

// Recherche dans le stock
await page.fill('#stock-search', 'fromage');
ok(await page.isVisible('h3:has-text("Fromage blanc")'), 'Recherche trouve l’aliment');
await page.fill('#stock-search', 'zzz');
ok(await page.isVisible('text=Aucun aliment trouvé'), 'État vide de recherche affiché');
await page.fill('#stock-search', '');

// Recette : ouvrir, ajouter les manquants
await page.click('nav >> text=Recettes');
await page.click('button[aria-label="Ouvrir la recette Pâtes à la tomate et au basilic"]');
await page.waitForSelector('h1:has-text("Pâtes")');
await page.screenshot({ path: '/home/claude/frigo-fute/tests/02-recette.png', fullPage: true });
await page.click('button:has-text("Ajouter les ingrédients manquants")');
await page.waitForSelector('text=article');
await page.click('nav >> text=Courses');
ok(await page.isVisible('text=Parmesan'), 'Parmesan (manquant) ajouté à la liste');
ok(!(await page.isVisible('.shop-item strong:has-text("Pâtes")')), 'Pâtes (en stock) non ajoutées');

// Acheter puis ajouter au stock
await page.click('.shop-item:has-text("Parmesan") input[type=checkbox]');
await page.click('.shop-item:has-text("Parmesan") >> text=Ajouter au stock');
await page.click('.modal-foot button:has-text("Enregistrer")');
await page.waitForSelector('text=ajouté au stock');
ok(!(await page.isVisible('.shop-item:has-text("Parmesan")')), 'Article retiré de la liste après ajout au stock');

// Persistance après rechargement
await page.reload();
await page.waitForSelector('h1');
await page.click('nav >> text=Mon stock');
ok(await page.isVisible('h3:has-text("Parmesan")'), 'Stock conservé après rechargement');

// Planning : vue et ajout des manquants
await page.click('nav >> text=Planning');
ok(await page.isVisible('text=Cette semaine'), 'Planning affiché');
await page.screenshot({ path: '/home/claude/frigo-fute/tests/03-planning.png', fullPage: true });
await page.click('nav >> text=Profil');
await page.screenshot({ path: '/home/claude/frigo-fute/tests/04-profil.png', fullPage: true });
await page.click('text=Effacer toutes mes données');
await page.click('.modal-foot button:has-text("Tout effacer")');
await page.waitForSelector('text=Données effacées');
await page.click('nav >> text=Mon stock');
ok(await page.isVisible('text=Votre stock est vide'), 'Effacement des données -> état vide');

// Thème sombre et capture
await page.click('nav >> text=Profil');
await page.click('text=Sombre');
await page.click('text=Restaurer les données de démonstration');
await page.click('.modal-foot button:has-text("Restaurer")');
await page.waitForSelector('text=restaurées');
await page.click('nav >> text=Accueil');
await page.screenshot({ path: '/home/claude/frigo-fute/tests/05-accueil-sombre.png', fullPage: true });

ok(errors.length === 0, 'Aucune erreur JavaScript' + (errors.length ? ': ' + errors.join(' | ') : ''));
await browser.close();
