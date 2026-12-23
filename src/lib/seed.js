// Données de démonstration. Les dates sont relatives à la date de création,
// pour que l'exemple reste crédible.

import { addDays, toDateStr } from './utils.js';

export const STORAGE_VERSION = 1;

const ing = (name, quantity, unit) => ({ name, quantity, unit });

export function buildRecipes() {
  return [
    {
      id: 'omelette-herbes',
      title: 'Omelette aux herbes',
      emoji: '🍳',
      time: 10,
      servings: 2,
      difficulty: 'Facile',
      vegetarian: true,
      ingredients: [ing('Œufs', 4, 'pièce'), ing('Lait', 50, 'ml'), ing('Beurre', 10, 'g'), ing('Herbes fraîches', 5, 'g')],
      steps: [
        'Battez les œufs avec le lait, le sel et le poivre.',
        'Hachez les herbes et ajoutez-les au mélange.',
        'Faites fondre le beurre dans une poêle à feu moyen.',
        'Versez les œufs et remuez doucement jusqu\u2019à ce qu\u2019ils soient juste pris.',
        'Pliez en deux et servez aussitôt.',
      ],
    },
    {
      id: 'pates-tomate-basilic',
      title: 'Pâtes à la tomate et au basilic',
      emoji: '🍝',
      time: 20,
      servings: 4,
      difficulty: 'Facile',
      vegetarian: true,
      ingredients: [
        ing('Pâtes', 400, 'g'),
        ing('Tomates', 500, 'g'),
        ing('Ail', 2, 'pièce'),
        ing('Huile d’olive', 30, 'ml'),
        ing('Basilic', 5, 'g'),
        ing('Parmesan', 40, 'g'),
      ],
      steps: [
        'Faites cuire les pâtes dans une grande casserole d’eau salée.',
        'Faites revenir l’ail émincé dans l’huile d’olive pendant 2 minutes.',
        'Ajoutez les tomates coupées en dés et laissez mijoter 10 minutes.',
        'Égouttez les pâtes, mélangez à la sauce et ajoutez le basilic.',
        'Servez avec le parmesan râpé.',
      ],
    },
    {
      id: 'riz-legumes-saute',
      title: 'Riz sauté aux légumes',
      emoji: '🍚',
      time: 25,
      servings: 2,
      difficulty: 'Facile',
      vegetarian: true,
      ingredients: [
        ing('Riz', 200, 'g'),
        ing('Carottes', 2, 'pièce'),
        ing('Oignon', 1, 'pièce'),
        ing('Œufs', 2, 'pièce'),
        ing('Sauce soja', 30, 'ml'),
        ing('Petits pois', 100, 'g'),
      ],
      steps: [
        'Cuisez le riz à l’avance, puis laissez-le refroidir.',
        'Émincez l’oignon et râpez les carottes.',
        'Faites revenir les légumes 5 minutes dans une poêle chaude.',
        'Poussez les légumes sur le côté, cassez les œufs et brouillez-les.',
        'Ajoutez le riz et la sauce soja, puis mélangez 3 minutes.',
      ],
    },
    {
      id: 'soupe-legumes',
      title: 'Soupe de légumes',
      emoji: '🥣',
      time: 35,
      servings: 4,
      difficulty: 'Facile',
      vegetarian: true,
      ingredients: [
        ing('Pommes de terre', 500, 'g'),
        ing('Carottes', 2, 'pièce'),
        ing('Poireau', 1, 'pièce'),
        ing('Oignon', 1, 'pièce'),
        ing('Bouillon', 1, 'pièce'),
      ],
      steps: [
        'Épluchez et coupez les légumes en morceaux.',
        'Faites suer l’oignon et le poireau dans un peu de matière grasse.',
        'Ajoutez les autres légumes et 1,5 L d’eau avec le bouillon.',
        'Laissez cuire 25 minutes à feu doux.',
        'Mixez jusqu’à obtenir une texture onctueuse.',
      ],
    },
    {
      id: 'poulet-poivrons',
      title: 'Poulet aux poivrons',
      emoji: '🍗',
      time: 30,
      servings: 4,
      difficulty: 'Moyen',
      vegetarian: false,
      ingredients: [
        ing('Blanc de poulet', 500, 'g'),
        ing('Poivron', 2, 'pièce'),
        ing('Oignon', 1, 'pièce'),
        ing('Tomates', 400, 'g'),
        ing('Huile d’olive', 15, 'ml'),
      ],
      steps: [
        'Coupez le poulet en lamelles et salez-le.',
        'Faites-le dorer dans l’huile d’olive, puis réservez.',
        'Faites revenir l’oignon et les poivrons émincés.',
        'Ajoutez les tomates et le poulet, puis laissez mijoter 15 minutes.',
      ],
    },
    {
      id: 'gratin-pommes-de-terre',
      title: 'Gratin de pommes de terre',
      emoji: '🥔',
      time: 50,
      servings: 4,
      difficulty: 'Facile',
      vegetarian: true,
      ingredients: [
        ing('Pommes de terre', 800, 'g'),
        ing('Crème fraîche', 200, 'g'),
        ing('Lait', 200, 'ml'),
        ing('Emmental', 80, 'g'),
        ing('Ail', 1, 'pièce'),
      ],
      steps: [
        'Préchauffez le four à 180 °C.',
        'Épluchez les pommes de terre et coupez-les en rondelles fines.',
        'Frottez le plat avec l’ail, puis disposez les pommes de terre en couches.',
        'Mélangez la crème, le lait et le fromage, puis versez sur le gratin.',
        'Enfournez 45 minutes, jusqu’à ce que le dessus soit doré.',
      ],
    },
    {
      id: 'wraps-thon-mais',
      title: 'Wraps thon et maïs',
      emoji: '🌯',
      time: 10,
      servings: 2,
      difficulty: 'Facile',
      vegetarian: false,
      ingredients: [
        ing('Tortillas', 4, 'pièce'),
        ing('Thon', 160, 'g'),
        ing('Maïs', 150, 'g'),
        ing('Crème fraîche', 60, 'g'),
        ing('Salade', 1, 'pièce'),
      ],
      steps: [
        'Égouttez le thon et le maïs.',
        'Mélangez le thon, le maïs et la crème fraîche.',
        'Lavez la salade et déchirez-la en morceaux.',
        'Garnissez les tortillas et roulez-les.',
      ],
    },
    {
      id: 'compote-pommes-cannelle',
      title: 'Compote de pommes à la cannelle',
      emoji: '🍎',
      time: 20,
      servings: 4,
      difficulty: 'Facile',
      vegetarian: true,
      ingredients: [ing('Pommes', 6, 'pièce'), ing('Sucre', 30, 'g'), ing('Eau', 50, 'ml'), ing('Cannelle', 2, 'g')],
      steps: [
        'Épluchez les pommes et coupez-les en quartiers.',
        'Mettez-les dans une casserole avec l’eau et le sucre.',
        'Couvrez et laissez cuire 15 minutes à feu doux, en remuant de temps en temps.',
        'Écrasez à la fourchette et parfumez à la cannelle.',
      ],
    },
    {
      id: 'lentilles-cumin',
      title: 'Lentilles corail au cumin',
      emoji: '🥘',
      time: 25,
      servings: 4,
      difficulty: 'Facile',
      vegetarian: true,
      ingredients: [
        ing('Lentilles corail', 250, 'g'),
        ing('Carottes', 2, 'pièce'),
        ing('Oignon', 1, 'pièce'),
        ing('Cumin', 2, 'g'),
        ing('Huile d’olive', 15, 'ml'),
        ing('Eau', 750, 'ml'),
      ],
      steps: [
        'Émincez l’oignon et coupez les carottes en rondelles.',
        'Faites revenir l’oignon et les carottes dans l’huile d’olive.',
        'Ajoutez le cumin, puis les lentilles rincées et l’eau.',
        'Laissez cuire 15 à 20 minutes, jusqu’à ce que les lentilles soient fondantes.',
      ],
    },
    {
      id: 'croque-maison',
      title: 'Croque-monsieur rapide',
      emoji: '🥪',
      time: 15,
      servings: 2,
      difficulty: 'Facile',
      vegetarian: false,
      ingredients: [
        ing('Pain de mie', 4, 'pièce'),
        ing('Jambon', 100, 'g'),
        ing('Emmental', 80, 'g'),
        ing('Beurre', 15, 'g'),
      ],
      steps: [
        'Beurrez une face de chaque tranche de pain.',
        'Garnissez de jambon et de fromage râpé, puis refermez.',
        'Faites dorer dans une poêle à feu moyen, 3 minutes de chaque côté.',
      ],
    },
  ];
}

// Stock de départ : quelques aliments proches de la date limite, un déjà périmé
// (pour montrer l'état), et des quantités sur plusieurs emplacements.
export function buildStock(now = new Date()) {
  const t = toDateStr(now);
  const d = (n) => addDays(t, n);
  return [
    { id: 's-oeufs', name: 'Œufs', quantity: 6, unit: 'pièce', category: 'oeufs', location: 'frigo', expiry: d(6) },
    { id: 's-lait', name: 'Lait', quantity: 1, unit: 'L', category: 'laitiers', location: 'frigo', expiry: d(2) },
    { id: 's-beurre', name: 'Beurre', quantity: 250, unit: 'g', category: 'laitiers', location: 'frigo', expiry: d(20) },
    { id: 's-emmental', name: 'Emmental', quantity: 150, unit: 'g', category: 'laitiers', location: 'frigo', expiry: d(10) },
    { id: 's-yaourt', name: 'Yaourt nature', quantity: 2, unit: 'pièce', category: 'laitiers', location: 'frigo', expiry: d(-1) },
    { id: 's-jambon', name: 'Jambon', quantity: 100, unit: 'g', category: 'viandes', location: 'frigo', expiry: d(3) },
    { id: 's-tomates', name: 'Tomates', quantity: 500, unit: 'g', category: 'legumes', location: 'frigo', expiry: d(1) },
    { id: 's-carottes', name: 'Carottes', quantity: 4, unit: 'pièce', category: 'legumes', location: 'frigo', expiry: d(12) },
    { id: 's-oignons', name: 'Oignon', quantity: 3, unit: 'pièce', category: 'legumes', location: 'placard', expiry: d(25) },
    { id: 's-pdt', name: 'Pommes de terre', quantity: 1, unit: 'kg', category: 'legumes', location: 'placard', expiry: d(14) },
    { id: 's-pates', name: 'Pâtes', quantity: 500, unit: 'g', category: 'feculents', location: 'placard', expiry: d(300) },
    { id: 's-riz', name: 'Riz', quantity: 1, unit: 'kg', category: 'feculents', location: 'placard', expiry: d(300) },
    { id: 's-lentilles', name: 'Lentilles corail', quantity: 250, unit: 'g', category: 'legumineuses', location: 'placard', expiry: '' },
    { id: 's-huile', name: 'Huile d’olive', quantity: 500, unit: 'ml', category: 'huiles', location: 'placard', expiry: d(200) },
    { id: 's-ail', name: 'Ail', quantity: 2, unit: 'pièce', category: 'legumes', location: 'placard', expiry: '' },
  ];
}

export function buildShopping() {
  return [];
}

export function buildPlan(now = new Date()) {
  const t = toDateStr(now);
  return [
    { id: 'p1', date: t, meal: 'Déjeuner', recipeId: 'omelette-herbes', servings: 2 },
    { id: 'p2', date: addDays(t, 1), meal: 'Dîner', recipeId: 'pates-tomate-basilic', servings: 4 },
  ];
}

export function buildPrefs() {
  return { householdSize: 2, vegetarian: false, avoid: '', theme: 'clair' };
}

export function buildSeed(now = new Date()) {
  return {
    version: STORAGE_VERSION,
    stock: buildStock(now),
    recipes: buildRecipes(),
    shopping: buildShopping(),
    plan: buildPlan(now),
    prefs: buildPrefs(),
  };
}

export function buildEmpty() {
  return {
    version: STORAGE_VERSION,
    stock: [],
    recipes: buildRecipes(),
    shopping: [],
    plan: [],
    prefs: buildPrefs(),
  };
}
