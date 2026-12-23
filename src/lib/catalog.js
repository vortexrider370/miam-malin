// Catalogue d'aliments courants, classé par catégorie (rayon).
// Chaque catégorie a une unité par défaut, modifiable dans le formulaire.
// Ce n'est pas une liste exhaustive de tous les aliments : la saisie libre reste possible.

const LIST = (s) => s.split(', ').map((x) => x.trim()).filter(Boolean);

export const CATEGORIES = [
  {
    id: 'legumes', label: 'Légumes', emoji: '🥦', unit: 'pièce',
    items: LIST(`Ail, Oignon, Oignon rouge, Échalote, Poireau, Carotte, Pomme de terre, Patate douce, Navet, Radis, Betterave, Panais, Topinambour, Céleri, Céleri-rave, Fenouil, Courgette, Aubergine, Poivron, Piment frais, Tomate, Concombre, Cornichon frais, Salade verte, Laitue, Mâche, Roquette, Endive, Cresson, Épinard, Blette, Chou vert, Chou rouge, Chou blanc, Chou-fleur, Brocoli, Chou de Bruxelles, Chou kale, Chou-rave, Haricots verts, Haricots plats, Petits pois frais, Fèves fraîches, Asperge, Artichaut, Salsifis, Maïs doux, Courge butternut, Potiron, Potimarron, Courge spaghetti, Champignon de Paris, Shiitaké, Pleurote, Cèpe, Girolle, Gombo, Manioc, Igname, Taro, Pousses de soja, Germes de haricot, Cébette, Rhubarbe, Edamame`),
  },
  {
    id: 'fruits', label: 'Fruits', emoji: '🍎', unit: 'pièce',
    items: LIST(`Pomme, Poire, Banane, Banane plantain, Orange, Clémentine, Mandarine, Pamplemousse, Pomelo, Citron, Citron vert, Yuzu, Bergamote, Pêche, Nectarine, Abricot, Prune, Mirabelle, Quetsche, Cerise, Fraise, Framboise, Myrtille, Mûre, Groseille, Cassis, Raisin blanc, Raisin noir, Melon, Pastèque, Ananas, Mangue, Papaye, Kiwi, Grenade, Figue fraîche, Kaki, Litchi, Goyave, Fruit de la passion, Carambole, Coing, Avocat, Noix de coco, Physalis, Pitaya, Nashi, Ramboutan, Durian`),
  },
  {
    id: 'epices', label: 'Épices et aromates', emoji: '🌶️', unit: 'g',
    items: LIST(`Sel fin, Fleur de sel, Gros sel, Poivre noir, Poivre blanc, Poivre vert, Piment d’Espelette, Piment de Cayenne, Paprika doux, Paprika fumé, Piment doux, Curcuma, Cumin, Graines de coriandre, Coriandre moulue, Cannelle, Muscade, Clou de girofle, Cardamome, Anis étoilé, Badiane, Graines de fenouil, Gingembre moulu, Gingembre frais, Safran, Curry en poudre, Garam masala, Ras el hanout, Quatre-épices, Five spice, Épices tandoori, Shichimi, Sumac, Zaatar, Herbes de Provence, Thym, Romarin, Laurier, Sauge, Origan, Basilic, Persil, Ciboulette, Estragon, Menthe, Aneth, Coriandre fraîche, Marjolaine, Sarriette, Citronnelle, Feuilles de curry, Vanille en gousse, Moutarde en graines, Ail en poudre, Oignon en poudre, Raifort, Wasabi, Bouquet garni, Herbes fraîches, Graines de moutarde`),
  },
  {
    id: 'viandes', label: 'Viandes', emoji: '🥩', unit: 'g',
    items: LIST(`Poulet entier, Blanc de poulet, Cuisse de poulet, Pilon de poulet, Aile de poulet, Escalope de dinde, Dinde entière, Filet de dinde, Canard, Magret de canard, Cuisse de canard confite, Pintade, Lapin, Bœuf haché, Bœuf haché 5 %, Viande hachée mixte, Steak, Entrecôte, Faux-filet, Bavette, Rumsteck, Rôti de bœuf, Bœuf à braiser, Joue de bœuf, Veau, Escalope de veau, Côte de veau, Rôti de porc, Côte de porc, Échine de porc, Filet mignon de porc, Travers de porc, Jambon blanc, Jambon cru, Lardons, Bacon, Poitrine fumée, Saucisse, Chipolata, Merguez, Chorizo, Saucisson sec, Rillettes, Pâté de campagne, Boudin noir, Boudin blanc, Andouille, Gigot d’agneau, Côtelette d’agneau, Épaule d’agneau, Foie de veau, Foie de volaille, Cœur de volaille, Gésier`),
  },
  {
    id: 'poissons', label: 'Poissons et fruits de mer', emoji: '🐟', unit: 'g',
    items: LIST(`Saumon, Saumon fumé, Truite, Truite fumée, Thon frais, Cabillaud, Colin, Lieu noir, Merlu, Sole, Daurade, Bar, Dorade, Maquereau, Sardine fraîche, Hareng, Anchois frais, Lotte, Raie, Flétan, Espadon, Églefin, Morue, Haddock, Julienne, Limande, Turbot, Rouget, Vivaneau, Crevettes grises, Crevettes roses, Gambas, Langoustines, Homard, Crabe, Tourteau, Araignée de mer, Moules, Huîtres, Coquilles Saint-Jacques, Palourdes, Couteaux, Bulots, Calamars, Encornets, Seiche, Poulpe, Surimi, Oursins, Bâtonnets de colin`),
  },
  {
    id: 'laitiers', label: 'Produits laitiers', emoji: '🧀', unit: 'g',
    items: LIST(`Lait entier, Lait demi-écrémé, Lait écrémé, Lait UHT, Yaourt nature, Yaourt grec, Yaourt aux fruits, Skyr, Kéfir, Fromage blanc, Petit-suisse, Crème fraîche épaisse, Crème fraîche légère, Crème liquide, Crème à fouetter, Beurre, Beurre doux, Beurre demi-sel, Beurre clarifié, Emmental, Comté, Gruyère, Parmesan, Grana padano, Mozzarella, Burrata, Ricotta, Mascarpone, Feta, Chèvre frais, Bûche de chèvre, Camembert, Brie, Coulommiers, Roquefort, Bleu d’Auvergne, Reblochon, Cantal, Raclette, Tomme, Gouda, Edam, Cheddar, Halloumi, Boursin, Fromage à tartiner, Fromage fondu en portions, Cottage cheese, Paneer`),
  },
  {
    id: 'oeufs', label: 'Œufs', emoji: '🥚', unit: 'pièce',
    items: LIST(`Œufs, Œufs bio, Œufs de plein air, Œufs de caille, Œufs liquides`),
  },
  {
    id: 'feculents', label: 'Féculents', emoji: '🍝', unit: 'g',
    items: LIST(`Riz blanc, Riz basmati, Riz complet, Riz rond, Riz arborio, Riz sauvage, Riz gluant, Riz à sushi, Pâtes, Spaghetti, Penne, Fusilli, Tagliatelle, Linguine, Lasagnes, Coquillettes, Macaronis, Orzo, Gnocchi, Couscous, Boulgour, Semoule fine, Semoule moyenne, Quinoa, Polenta, Farine de blé, Farine complète, Farine de sarrasin, Flocons d’avoine, Müesli, Orge perlé, Millet, Sarrasin, Nouilles de riz, Nouilles chinoises, Vermicelles de riz, Udon, Soba, Fécule de maïs, Pain azyme`),
  },
  {
    id: 'legumineuses', label: 'Légumineuses', emoji: '🫘', unit: 'g',
    items: LIST(`Lentilles vertes, Lentilles corail, Lentilles blondes, Lentilles beluga, Pois chiches, Haricots rouges, Haricots blancs, Haricots noirs, Flageolets, Haricots cannellini, Fèves sèches, Pois cassés, Pois verts secs, Soja jaune, Mung, Azuki`),
  },
  {
    id: 'sauces', label: 'Sauces et condiments', emoji: '🫙', unit: 'ml',
    items: LIST(`Ketchup, Moutarde, Moutarde à l’ancienne, Moutarde forte, Mayonnaise, Sauce soja, Sauce huître, Sauce Worcestershire, Tabasco, Sriracha, Harissa, Pesto, Tapenade, Sauce tomate, Concentré de tomates, Coulis de tomates, Passata, Sauce barbecue, Nuoc-mâm, Miso, Pâte de curry, Pâte de curry rouge, Pâte de tamarin, Tahini, Sauce aigre-douce, Sauce teriyaki, Sauce sweet chili, Sauce César, Sauce béarnaise, Sauce bolognaise, Bouillon de légumes, Bouillon de volaille, Bouillon de bœuf, Fond de veau, Vinaigre`),
  },
  {
    id: 'huiles', label: 'Huiles et vinaigres', emoji: '🫒', unit: 'ml',
    items: LIST(`Huile d’olive, Huile d’olive vierge extra, Huile de tournesol, Huile de colza, Huile de sésame, Huile de noix, Huile de pépins de raisin, Huile de coco, Huile de pépins de courge, Vinaigre balsamique, Vinaigre de vin rouge, Vinaigre de vin blanc, Vinaigre de cidre, Vinaigre de riz, Vinaigre de xérès, Vinaigre de framboise`),
  },
  {
    id: 'epicerie_sucree', label: 'Épicerie sucrée', emoji: '🍯', unit: 'g',
    items: LIST(`Sucre blanc, Sucre roux, Cassonade, Sucre glace, Sucre vanillé, Miel, Sirop d’érable, Sirop d’agave, Confiture de fraise, Confiture d’abricot, Confiture de framboise, Gelée de groseille, Pâte à tartiner noisette cacao, Crème de marrons, Pâte d’amande, Chocolat noir, Chocolat au lait, Chocolat blanc, Pépites de chocolat, Cacao en poudre, Levure chimique, Levure boulangère, Gélatine, Extrait de vanille, Caramel liquide, Compote de pommes, Compote sans sucres ajoutés, Sucre candi, Vermicelles de sucre`),
  },
  {
    id: 'conserves', label: 'Conserves', emoji: '🥫', unit: 'pièce',
    items: LIST(`Thon en boîte, Sardines en boîte, Maquereau en boîte, Maïs en boîte, Haricots verts en boîte, Petits pois en boîte, Pois chiches en boîte, Lentilles en boîte, Haricots rouges en boîte, Haricots blancs en boîte, Tomates pelées en boîte, Tomates concassées, Champignons de Paris en boîte, Artichauts en conserve, Cornichons au vinaigre, Olives vertes, Olives noires, Câpres, Purée de tomates, Ratatouille, Choucroute, Chili con carne, Soupe en brique, Pêches au sirop, Ananas en boîte, Lait de coco en boîte, Compote en gourde, Foie gras, Rillettes en boîte`),
  },
  {
    id: 'surgeles', label: 'Surgelés', emoji: '🧊', unit: 'g',
    items: LIST(`Petits pois surgelés, Épinards surgelés, Haricots verts surgelés, Brocolis surgelés, Mélange de légumes surgelés, Poêlée surgelée, Frites surgelées, Pommes de terre rissolées surgelées, Pizza surgelée, Poisson pané, Filets de colin surgelés, Crevettes surgelées, Fruits rouges surgelés, Mangue surgelée, Gnocchi surgelés, Pâte feuilletée surgelée, Pain surgelé, Lardons surgelés, Bâtonnets de poisson, Quiche surgelée`),
  },
  {
    id: 'boulangerie', label: 'Pain et boulangerie', emoji: '🥖', unit: 'pièce',
    items: LIST(`Baguette, Pain de campagne, Pain complet, Pain de mie, Pain aux céréales, Pain de seigle, Pain au lait, Brioche, Croissant, Pain naan, Pita, Tortillas, Wraps, Bagel, Galettes de blé noir, Crêpes, Pain azyme`),
  },
  {
    id: 'fruits_secs', label: 'Noix et fruits secs', emoji: '🥜', unit: 'g',
    items: LIST(`Amandes, Amandes effilées, Noix, Noix de cajou, Noisettes, Pistaches, Noix du Brésil, Noix de pécan, Noix de macadamia, Graines de tournesol, Graines de courge, Graines de chia, Graines de lin, Sésame, Pignons de pin, Raisins secs, Dattes, Abricots secs, Figues séchées, Pruneaux, Cranberries séchées, Cacahuètes, Beurre de cacahuète, Noix de coco râpée, Mélange apéritif`),
  },
  {
    id: 'boissons', label: 'Boissons', emoji: '🧃', unit: 'L',
    items: LIST(`Eau plate, Eau gazeuse, Jus d’orange, Jus de pomme, Jus de raisin, Jus de tomate, Jus de pamplemousse, Jus multifruits, Lait d’amande, Lait de soja, Lait d’avoine, Lait de coco, Boisson au riz, Café moulu, Café en grains, Café soluble, Thé noir, Thé vert, Infusion, Tisane, Chocolat chaud en poudre, Soda, Cola, Sirop de grenadine, Sirop de menthe, Kombucha, Vin rouge, Vin blanc, Bière, Cidre, Rhum, Whisky`),
  },
  {
    id: 'plats', label: 'Plats préparés', emoji: '🍲', unit: 'pièce',
    items: LIST(`Soupe fraîche, Velouté, Quiche, Hachis parmentier, Taboulé, Salade composée, Houmous, Guacamole, Tzatziki, Pizza fraîche, Sushis, Plat cuisiné, Lasagnes fraîches, Blanquette, Pâté en croûte, Bœuf bourguignon, Couscous prêt à consommer, Galettes de légumes`),
  },
  {
    id: 'desserts', label: 'Desserts et pâtisserie', emoji: '🍰', unit: 'pièce',
    items: LIST(`Gâteau au chocolat, Tarte aux pommes, Tarte au citron, Flan pâtissier, Crème dessert, Mousse au chocolat, Crème brûlée, Biscuits secs, Biscuits au beurre, Madeleines, Gâteau de Savoie, Pain d’épices, Macarons, Cookies, Fondant au chocolat, Glace vanille, Sorbet, Mochi`),
  },
  {
    id: 'autre', label: 'Autre', emoji: '📦', unit: 'pièce',
    items: LIST(`Papier cuisson, Sopalin, Sac congélation, Film alimentaire, Café capsule, Bouteille de gaz, Autre`),
  },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

// Anciens libellés enregistrés avant ce catalogue.
const LEGACY = {
  'fruits': 'fruits',
  'légumes': 'legumes',
  'produits laitiers': 'laitiers',
  'viande et poisson': 'viandes',
  'féculents': 'feculents',
  'épicerie': 'epicerie_sucree',
  'boissons': 'boissons',
  'autre': 'autre',
};

// Renvoie la catégorie d'un aliment, qu'il soit enregistré avec un identifiant ou un ancien libellé.
export function categoryOf(value) {
  if (CATEGORY_BY_ID[value]) return CATEGORY_BY_ID[value];
  const id = LEGACY[value];
  return CATEGORY_BY_ID[id] || CATEGORY_BY_ID.autre;
}

export function normalizeCategoryId(value) {
  return categoryOf(value).id;
}

// Recherche simple : les noms qui commencent par la saisie passent avant ceux qui la contiennent.
// Les accents et la casse sont ignorés.
function fold(s) {
  return String(s)
    .replace(/œ/gi, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’']/g, ' ')
    .trim();
}

export function searchFoods(query, limit = 8) {
  const q = fold(query);
  if (!q) return [];
  const starts = [];
  const contains = [];
  for (const cat of CATEGORIES) {
    for (const name of cat.items) {
      const n = fold(name);
      if (n.startsWith(q)) starts.push({ name, category: cat });
      else if (n.includes(q)) contains.push({ name, category: cat });
    }
  }
  const byLength = (a, b) => a.name.length - b.name.length;
  starts.sort(byLength);
  contains.sort(byLength);
  return [...starts, ...contains].slice(0, limit);
}

export const FOOD_COUNT = CATEGORIES.reduce((sum, c) => sum + c.items.length, 0);
