// Scan de code-barres.
//
// - Lecture caméra : API BarcodeDetector du navigateur. Disponible surtout sur Chrome/Edge
//   Android et certains navigateurs récents. Ailleurs, l'utilisateur saisit le code à la main.
// - Recherche produit : Open Food Facts (base publique et collaborative, sans clé d'API).
//   Source utilisée : https://world.openfoodfacts.org. En cas d'échec, de hors ligne ou de
//   produit absent, l'application propose la saisie manuelle.

export function canScanWithCamera() {
  return (
    typeof window !== 'undefined' &&
    'BarcodeDetector' in window &&
    !!navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function'
  );
}

const CATEGORY_HINTS = [
  ['en:dairies', 'laitiers'],
  ['en:cheeses', 'laitiers'],
  ['en:fruits', 'fruits'],
  ['en:vegetables', 'legumes'],
  ['en:meats', 'viandes'],
  ['en:fishes', 'poissons'],
  ['en:beverages', 'boissons'],
  ['en:cereals', 'feculents'],
  ['en:pastas', 'feculents'],
];

function guessCategory(tags = []) {
  for (const [tag, category] of CATEGORY_HINTS) {
    if (tags.some((t) => t.startsWith(tag))) return category;
  }
  return 'autre';
}

// Renvoie { name, category } ou null si le produit est introuvable.
// Lance une erreur en cas de problème réseau (l'appelant affiche alors la saisie manuelle).
export async function lookupProduct(code, { signal } = {}) {
  const clean = String(code).replace(/\D/g, '');
  if (clean.length < 8) return null;
  const url = `https://world.openfoodfacts.org/api/v2/product/${clean}.json?fields=product_name,brands,categories_tags`;
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Open Food Facts a répondu ${res.status}`);
  const data = await res.json();
  if (data.status !== 1 || !data.product || !data.product.product_name) return null;
  const p = data.product;
  return {
    name: p.product_name.trim(),
    category: guessCategory(p.categories_tags),
  };
}
