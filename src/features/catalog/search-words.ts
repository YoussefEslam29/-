// Other words people use. `products` are dishes she makes; `category` is the nearest thing when she doesn't make it.
// Spelling variants (ة/ه, أ/ا) are handled already, so each word is written once. The user may correct this list.

export type SearchWord = { words: string[]; products?: string[]; category?: string };

export const searchWords: SearchWord[] = [
  { words: ['مكرونة', 'باستا', 'pasta', 'macaroni'], products: ['bechamel', 'negresco'] },
  { words: ['أرز', 'rice'], products: ['rice', 'rice-kofta'] },
  { words: ['دولمة', 'يبرق', 'dolma'], products: ['mahshi-vine-leaves', 'vine-leaves'] },
  { words: ['فول', 'fava'], products: ['besara'] },
  { words: ['فراخ', 'دجاج', 'chicken'], products: ['goulash-chicken', 'pane', 'shish', 'strips'] },
  { words: ['لحمة', 'لحم', 'meat', 'beef'], products: ['dawood-basha', 'grill-kofta', 'zucchini-meat', 'potatoes-meat', 'sambousek'] },
  { words: ['مشويات', 'كباب', 'grill', 'bbq', 'kebab'], products: ['grill-kofta', 'shish'] },
  { words: ['صلصة', 'sauce'], products: ['tomato-sauce', 'mahshi-sauce'] },
  { words: ['ثوم', 'garlic'], products: ['garlic-cloves', 'garlic-minced'] },
  { words: ['هدية', 'هدايا', 'عيد ميلاد', 'gift', 'birthday'], products: ['names-chocolate', 'flower-bouquet'] },

  { words: ['بيتزا', 'برجر', 'كريب', 'كشري', 'شاورما', 'pizza', 'burger', 'koshary', 'shawarma'], category: 'home' },
  { words: ['كيك', 'تورتة', 'جاتوه', 'بسكوت', 'حلويات', 'cake', 'dessert', 'biscuit', 'sweets'], category: 'chocolate' },
  { words: ['سلطة', 'salad', 'vegetables'], category: 'ready' },
];
