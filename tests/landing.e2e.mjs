import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/npm-tools/node_modules/playwright/index.js');
const base = 'http://localhost:4173/';
const browser = await chromium.launch();
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };

// Mobile
const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const errs = [];
m.on('pageerror', (e) => errs.push(e.message));
m.on('console', (x) => { if (x.type() === 'error') errs.push(x.text()); });
await m.goto(base);
ok(await m.isHidden('#menu-liens'), 'Menu mobile fermé au chargement');
await m.click('.menu-toggle');
ok(await m.isVisible('#menu-liens'), 'Menu mobile s’ouvre');
ok((await m.getAttribute('.menu-toggle', 'aria-expanded')) === 'true', 'aria-expanded = true');
await m.click('#menu-liens a[href="#faq"]');
ok(await m.isHidden('#menu-liens'), 'Menu se referme après clic sur un lien');
await m.waitForTimeout(900);
const faqTop = await m.evaluate(() => document.getElementById('faq').getBoundingClientRect().top);
ok(faqTop < 160 && faqTop > -50, `Ancre FAQ atteinte (top=${Math.round(faqTop)})`);
const overflow = await m.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
ok(!overflow, 'Pas de défilement horizontal en mobile');
await m.evaluate(() => window.scrollTo(0, 0));
await m.screenshot({ path: 'tests/landing-mobile.png', fullPage: true });
await m.click('details summary >> text=Faut-il un compte');
ok(await m.isVisible('text=Oui, un compte'), 'FAQ se déplie');
ok(await m.isVisible(".hero a[href=\"app.html\"]"), 'Bouton Essayer gratuitement pointe vers l’application');
ok(errs.length === 0, 'Aucune erreur JS en mobile' + (errs.length ? ': ' + errs.join(' | ') : ''));

// Desktop
const d = await browser.newPage({ viewport: { width: 1280, height: 860 } });
await d.goto(base);
ok(await d.isVisible('.nav-links a[href="#faq"]') && await d.isHidden('.menu-toggle'), 'Navigation complète en desktop, pas de bouton menu');
await d.screenshot({ path: 'tests/landing-desktop.png', fullPage: true });
await browser.close();
