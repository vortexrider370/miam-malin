# Frigo Futé

Application web anti-gaspillage alimentaire : savoir ce que vous avez, cuisiner avec, acheter seulement ce qui manque.

## Pages

- `/` (`index.html`) : page d'accueil publique Miam Malin, point d'entrée du site.
- `/app.html` : l'application Frigo Futé. Les boutons « Essayer gratuitement » y mènent.

## Lancer l'application

Prérequis : Node.js 18 ou plus récent.

```bash
npm install
npm run dev        # développement, puis ouvrir http://localhost:5173 (page d'accueil)
```

Version de production :

```bash
npm run build      # génère dist/
npm run preview    # prévisualise dist/ sur http://localhost:4173
```

## Tests

```bash
node tests/logic.test.mjs   # règles de calcul : stock, unités, doublons, périmés, préférences
```

`tests/landing.e2e.mjs` teste la page d'accueil (`/`), `tests/e2e.mjs` teste l'application (`/app.html`). Lancez `npm run preview` avant, sur le port 4173.

## Fonctions

- **Accueil** : nombre d'aliments, à acheter, aliments à utiliser bientôt, recette du jour, accès rapides.
- **Mon stock** : ajout, modification, suppression (avec confirmation), « Consommé », recherche, filtres catégorie et « bientôt périmé ».
- **Scan de code-barres** : caméra via `BarcodeDetector` si le navigateur le supporte ; sinon saisie du code. Recherche produit via Open Food Facts. Le formulaire reste modifiable avant enregistrement.
- **Recettes** : 10 recettes de démonstration, portions ajustables, ingrédients en stock / insuffisants / absents, filtres, suppression.
- **Liste de courses** : ajout des seuls manquants, regroupement, pas de doublon à l'ajout répété, achetés séparés, « Ajouter au stock ».
- **Planning** : repas par jour (déjeuner, dîner), semaine précédente/suivante, ajout des manquants de la semaine.
- **Profil** : taille du foyer, végétarien, aliments à éviter, thème clair/sombre, restauration des données de démonstration, effacement total.

## Catalogue d'aliments

- `src/lib/catalog.js` : environ 630 aliments courants, répartis en 20 rayons (légumes, fruits, épices et aromates, viandes, poissons et fruits de mer, produits laitiers, œufs, féculents, légumineuses, sauces, huiles, épicerie sucrée, conserves, surgelés, pain, fruits secs, boissons, plats préparés, desserts, autre).
- Dans le formulaire d'ajout, on tape le début du nom ou on choisit par rayon. Le rayon et l'unité se remplissent automatiquement, et la saisie libre reste possible.
- Les anciens rayons enregistrés sont convertis automatiquement.
- Ce n'est pas une liste exhaustive de tous les aliments. Pour l'élargir, ajoutez des noms dans le rayon concerné.

## Comptes

- Chaque personne se crée un compte (pseudo + mot de passe) sur l'écran de connexion de `app.html`.
- Les comptes sont stockés sur **cet appareil uniquement**. Le mot de passe est haché (PBKDF2, SHA-256, 200 000 itérations, sel aléatoire). Il n'est jamais enregistré en clair.
- Les données de chaque compte sont séparées (clé `frigo-fute-data:<identifiant>`).
- Déconnexion et suppression du compte (avec ses données) dans Profil.
- Limites : pas de synchronisation entre appareils, pas de récupération de mot de passe, et quiconque a accès au navigateur peut supprimer le compte.
- Pour une connexion réelle partout, il faut un service serveur (authentification + base de données). Le code de `src/lib/accounts.js` est isolé pour être remplacé.

## Données

- Stockage dans le `localStorage` du navigateur, clé `frigo-fute-v1`. Aucun compte, aucun serveur.
- Les données sont liées à l'appareil et au navigateur. Elles ne se synchronisent pas.
- Les dates de démonstration sont calculées à la première ouverture.

## Règles de comparaison des ingrédients

Décrites dans `src/lib/matching.js` :

- Noms comparés après normalisation (minuscules, accents, « œ » = « oe », « s » final ignoré). Pas de correspondance floue.
- Unités converties par famille : masse (g, kg), volume (ml, L), pièce. L'unité « autre » n'est comparable qu'à elle-même.
- Un lot périmé n'est pas compté comme disponible.

## Limites connues

- Le scan caméra dépend du navigateur (`BarcodeDetector`) ; Safari et Firefox demandent en général la saisie manuelle.
- La recherche produit nécessite une connexion et une base Open Food Facts qui peut être incomplète.
- Les recettes ne peuvent pas être créées ni modifiées depuis l'application : seule la suppression est prévue.
- « Consommé » retire l'aliment du stock, sans historique.

## Structure

```
src/
  lib/        données, calculs, réducteur, stockage, scan
  components/ formulaires, modales, scanner, composants communs
  screens/    Accueil, Stock, Recettes, Courses, Planning, Profil
  App.jsx     navigation et notifications
  styles.css  thème clair/sombre, mobile d'abord
tests/        tests logiques et test navigateur
```
