import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/npm-tools/node_modules/playwright/index.js');
import { signUp } from './e2e-helpers.mjs';

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };

await page.goto('http://localhost:4173/app.html');
await signUp(page, 'Catalogue', 'motdepasse');
await page.click('nav >> text=Mon stock');
await page.click('.page-actions >> text=Ajouter un aliment');

// Recherche : suggestions du catalogue, catégorie et unité remplies automatiquement
await page.fill('#sf-name', 'cum');
await page.waitForSelector('.suggestions button:has-text("Cumin")');
ok(await page.isVisible('.suggestions button:has-text("Cumin")'), 'Recherche « cum » propose Cumin');
await page.click('.suggestions button:has-text("Cumin")');
ok((await page.inputValue('#sf-name')) === 'Cumin', 'Choisir une suggestion remplit le nom');
ok((await page.inputValue('#sf-cat')) === 'epices', 'Rayon rempli automatiquement : Épices');
ok((await page.inputValue('#sf-unit')) === 'g', 'Unité par défaut du rayon : g');

// Parcours par rayon : Poissons -> Saumon
await page.click('.rayon-chips >> text=Poissons et fruits de mer');
await page.click('.rayon-item:has-text("Saumon")');
ok((await page.inputValue('#sf-name')) === 'Saumon', 'Choisir dans le rayon remplit le nom');
ok((await page.inputValue('#sf-cat')) === 'poissons', 'Rayon Poissons sélectionné');
await page.fill('#sf-qty', '2');
await page.click('.modal-foot button:has-text("Enregistrer")');
await page.waitForSelector('text=Aliment ajouté au stock');
ok(await page.isVisible('.stock-card h3:has-text("Saumon")'), 'Saumon ajouté au stock');
ok(await page.isVisible('.stock-card:has-text("Poissons et fruits de mer")'), 'La fiche affiche le nom du rayon');

// Filtre par rayon
await page.selectOption('#stock-cat', 'poissons');
ok(await page.isVisible('h3:has-text("Saumon")'), 'Filtre par rayon garde Saumon');
await page.selectOption('#stock-cat', 'legumes');
ok(!(await page.isVisible('h3:has-text("Saumon")')), 'Filtre légumes masque Saumon');
await page.selectOption('#stock-cat', '');

// Saisie libre toujours possible
await page.click('.page-actions >> text=Ajouter un aliment');
await page.fill('#sf-name', 'Fruit inconnu du catalogue');
await page.click('.modal-foot button:has-text("Enregistrer")');
await page.waitForSelector('text=Aliment ajouté au stock');
ok(await page.isVisible('h3:has-text("Fruit inconnu")'), 'Un aliment hors catalogue reste enregistrable');

ok(errs.length === 0, 'Aucune erreur JavaScript' + (errs.length ? ': ' + errs.join(' | ') : ''));
await browser.close();
