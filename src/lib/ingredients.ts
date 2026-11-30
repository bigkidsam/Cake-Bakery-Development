import type { Product } from '@/components/CakeCustomizerModal';

export type IngredientCategory =
  | 'Basic Cake Ingredients'
  | 'Chocolate Cake Ingredients'
  | 'Cream & Decoration Ingredients'
  | 'Flavouring Ingredients'
  | 'Cake Filling Ingredients';

export interface BakeryIngredient {
  name: string;
  category: IngredientCategory;
  weight: number;
  keywords: string[];
}

export const BAKERY_INGREDIENTS: BakeryIngredient[] = [
  // 1. Basic Cake Ingredients
  { name: 'All-Purpose Flour (Maida)', category: 'Basic Cake Ingredients', weight: 1, keywords: ['flour', 'maida', 'sponge', 'cupcake', 'cake'] },
  { name: 'Sugar', category: 'Basic Cake Ingredients', weight: 1, keywords: ['sugar', 'sweet', 'caramelized', 'cake', 'sponge'] },
  { name: 'Butter', category: 'Basic Cake Ingredients', weight: 1, keywords: ['butter', 'buttercream'] },
  { name: 'Refined Oil', category: 'Basic Cake Ingredients', weight: 1, keywords: ['refined oil', 'oil', 'moist'] },
  { name: 'Milk', category: 'Basic Cake Ingredients', weight: 1, keywords: ['milk', 'creamy', 'mousse'] },
  { name: 'Baking Powder', category: 'Basic Cake Ingredients', weight: 1, keywords: ['baking powder', 'airy', 'sponge'] },
  { name: 'Baking Soda', category: 'Basic Cake Ingredients', weight: 1, keywords: ['baking soda', 'cocoa', 'velvet'] },
  { name: 'Vanilla Essence', category: 'Basic Cake Ingredients', weight: 2, keywords: ['vanilla', 'funfetti'] },
  { name: 'Salt', category: 'Basic Cake Ingredients', weight: 1, keywords: ['salt', 'salted', 'caramel'] },
  { name: 'Corn Flour', category: 'Basic Cake Ingredients', weight: 1, keywords: ['corn flour', 'cornflour', 'custard'] },
  { name: 'Curd (Yogurt)', category: 'Basic Cake Ingredients', weight: 1, keywords: ['curd', 'yogurt', 'eggless'] },

  // 2. Chocolate Cake Ingredients
  { name: 'Cocoa Powder', category: 'Chocolate Cake Ingredients', weight: 3, keywords: ['cocoa', 'chocolate', 'red velvet', 'black forest', 'mocha'] },
  { name: 'Dark Chocolate', category: 'Chocolate Cake Ingredients', weight: 4, keywords: ['dark chocolate', 'belgian chocolate', 'dark belgian', 'truffle', 'black forest'] },
  { name: 'Chocolate Compound', category: 'Chocolate Cake Ingredients', weight: 3, keywords: ['chocolate compound', 'chocolate', 'choco'] },
  { name: 'Chocolate Chips', category: 'Chocolate Cake Ingredients', weight: 3, keywords: ['chocolate chip', 'choco chip', 'chip'] },
  { name: 'Chocolate Essence', category: 'Chocolate Cake Ingredients', weight: 3, keywords: ['chocolate essence', 'chocolate', 'mocha'] },
  { name: 'Chocolate Ganache', category: 'Chocolate Cake Ingredients', weight: 4, keywords: ['ganache', 'truffle', 'fudge'] },
  { name: 'Chocolate Syrup', category: 'Chocolate Cake Ingredients', weight: 3, keywords: ['chocolate syrup', 'fudge', 'drizzle'] },

  // 3. Cream & Decoration Ingredients
  { name: 'Non-Dairy Whipping Cream', category: 'Cream & Decoration Ingredients', weight: 2, keywords: ['non-dairy', 'whipped', 'whipping cream', 'pastel', 'bento'] },
  { name: 'Dairy Whipping Cream', category: 'Cream & Decoration Ingredients', weight: 2, keywords: ['dairy cream', 'whipped dairy', 'cream cheese', 'fresh cream'] },
  { name: 'White Chocolate', category: 'Cream & Decoration Ingredients', weight: 3, keywords: ['white chocolate', 'ivory', 'white truffle'] },
  { name: 'Food Colours', category: 'Cream & Decoration Ingredients', weight: 2, keywords: ['food colour', 'food-grade', 'edible colour', 'pastel', 'crimson', 'red velvet', 'photo'] },
  { name: 'Cake Gel', category: 'Cream & Decoration Ingredients', weight: 2, keywords: ['cake gel', 'sponge'] },
  { name: 'Fondant', category: 'Cream & Decoration Ingredients', weight: 3, keywords: ['fondant', 'designer', 'tier', 'custom'] },
  { name: 'Sprinkles', category: 'Cream & Decoration Ingredients', weight: 3, keywords: ['sprinkle', 'funfetti', 'confetti'] },
  { name: 'Glucose Syrup', category: 'Cream & Decoration Ingredients', weight: 2, keywords: ['glucose', 'glaze', 'mirror'] },
  { name: 'Cherries', category: 'Cream & Decoration Ingredients', weight: 3, keywords: ['cherry', 'cherries', 'black forest'] },
  { name: 'Silver Balls', category: 'Cream & Decoration Ingredients', weight: 3, keywords: ['silver ball', 'pearl', 'gold leaf', 'metallic'] },
  { name: 'Chocolate Shavings', category: 'Cream & Decoration Ingredients', weight: 3, keywords: ['shaving', 'curls', 'flakes', 'black forest'] },
  { name: 'Edible Decorations', category: 'Cream & Decoration Ingredients', weight: 3, keywords: ['edible', 'floral', 'sugar sheet', 'gold leaf', 'decoration'] },

  // 4. Flavouring Ingredients
  { name: 'Pineapple Essence', category: 'Flavouring Ingredients', weight: 4, keywords: ['pineapple'] },
  { name: 'Strawberry Essence', category: 'Flavouring Ingredients', weight: 4, keywords: ['strawberry', 'berry'] },
  { name: 'Butterscotch Essence', category: 'Flavouring Ingredients', weight: 4, keywords: ['butterscotch', 'caramel', 'biscoff'] },
  { name: 'Mango Essence', category: 'Flavouring Ingredients', weight: 4, keywords: ['mango'] },
  { name: 'Orange Essence', category: 'Flavouring Ingredients', weight: 4, keywords: ['orange', 'citrus'] },
  { name: 'Coffee Essence', category: 'Flavouring Ingredients', weight: 4, keywords: ['coffee', 'mocha', 'espresso', 'tiramisu'] },
  { name: 'Rose Essence', category: 'Flavouring Ingredients', weight: 4, keywords: ['rose', 'rasmalai', 'floral', 'gulkand'] },

  // 5. Cake Filling Ingredients
  { name: 'Pineapple Crush', category: 'Cake Filling Ingredients', weight: 4, keywords: ['pineapple', 'compote'] },
  { name: 'Strawberry Crush', category: 'Cake Filling Ingredients', weight: 4, keywords: ['strawberry', 'berry'] },
  { name: 'Blueberry Crush', category: 'Cake Filling Ingredients', weight: 4, keywords: ['blueberry', 'berry'] },
  { name: 'Mango Crush', category: 'Cake Filling Ingredients', weight: 4, keywords: ['mango'] },
  { name: 'Caramel Sauce', category: 'Cake Filling Ingredients', weight: 4, keywords: ['caramel', 'butterscotch', 'biscoff', 'spiced'] },
  { name: 'Chocolate Spread', category: 'Cake Filling Ingredients', weight: 4, keywords: ['nutella', 'ferrero', 'hazelnut', 'chocolate spread'] },
  { name: 'Fruit Jam', category: 'Cake Filling Ingredients', weight: 3, keywords: ['jam', 'compote', 'fruit'] },
  { name: 'Chopped Fruits', category: 'Cake Filling Ingredients', weight: 3, keywords: ['chopped fruit', 'fresh fruit', 'fruit', 'pineapple', 'berry'] },
  { name: 'Nuts (Almonds, Cashews, Walnuts)', category: 'Cake Filling Ingredients', weight: 4, keywords: ['almond', 'cashew', 'walnut', 'hazelnut', 'nut', 'crunch', 'ferrero'] },
];

function buildProductCorpus(product: Product): string {
  let flavorsText = '';
  if (product.flavorsJson) {
    try {
      const parsed = JSON.parse(product.flavorsJson);
      if (Array.isArray(parsed)) {
        flavorsText = parsed.join(' ');
      }
    } catch {
      flavorsText = product.flavorsJson;
    }
  }
  return `${product.name} ${product.description} ${product.category} ${flavorsText}`.toLowerCase();
}

export function parseIngredientsJson(ingredientsJson?: string | null): string[] {
  if (!ingredientsJson) return [];
  try {
    const parsed = JSON.parse(ingredientsJson);
    if (Array.isArray(parsed)) {
      return parsed.map((s) => String(s).trim()).filter(Boolean);
    }
  } catch {
    // ignore malformed JSON
  }
  return [];
}

export function extractProductIngredients(product: Product): BakeryIngredient[] {
  const explicitNames = parseIngredientsJson(product.ingredientsJson);
  if (explicitNames.length > 0) {
    const byName = new Map(BAKERY_INGREDIENTS.map((i) => [i.name.toLowerCase(), i]));
    return explicitNames.map((raw) => {
      const known = byName.get(raw.toLowerCase());
      if (known) return known;
      return {
        name: raw,
        category: 'Cake Filling Ingredients',
        weight: 3,
        keywords: [raw.toLowerCase()],
      };
    });
  }

  const corpus = buildProductCorpus(product);
  const matched: BakeryIngredient[] = [];
  const seen = new Set<string>();

  for (const ing of BAKERY_INGREDIENTS) {
    if (seen.has(ing.name)) continue;
    const isMatch = ing.keywords.some((kw) => corpus.includes(kw));
    if (isMatch) {
      seen.add(ing.name);
      matched.push(ing);
    }
  }

  return matched;
}

export interface IngredientSimilarityResult {
  product: Product;
  score: number;
  sharedIngredients: BakeryIngredient[];
  sharedSpecialtyCount: number;
}

export function scoreSimilarByIngredients(
  currentProduct: Product,
  candidates: Product[]
): IngredientSimilarityResult[] {
  const currentIngredients = extractProductIngredients(currentProduct);
  const currentMap = new Map(currentIngredients.map((i) => [i.name, i]));

  return candidates
    .filter((p) => p.id !== currentProduct.id)
    .map((candidate) => {
      const candidateIngredients = extractProductIngredients(candidate);
      const sharedIngredients = candidateIngredients.filter((i) =>
        currentMap.has(i.name)
      );

      let score = 0;
      let sharedSpecialtyCount = 0;

      for (const ing of sharedIngredients) {
        score += ing.weight;
        if (ing.category !== 'Basic Cake Ingredients') {
          sharedSpecialtyCount += 1;
        }
      }

      // Small tie-breakers for same category / bestseller
      if (candidate.category === currentProduct.category) score += 1.5;
      if (candidate.isBestseller) score += 0.5;

      return {
        product: candidate,
        score,
        sharedIngredients,
        sharedSpecialtyCount,
      };
    })
    .sort((a, b) => b.score - a.score);
}
