import { categoryPhotos, productPhotos } from './photos';
import type { Catalog, Category, Product, Variant } from './types';

// Names and prices come from the list in her WhatsApp group, sent by the user on 15 December 2026.
// More products are still to come. Prices here are in pounds; the app stores whole piastres.
// The ids are the addresses of shared links, so do not change them.

const category = (id: string, order: number, ar: string, en: string): Category => ({
  id, order, name: { ar, en }, hidden: false, ...(categoryPhotos[id] ? { image: categoryPhotos[id] } : {}),
});

const size = (id: string, ar: string, en: string, pounds: number | null = null): Variant => ({
  id, label: { ar, en }, pricePiastres: pounds === null ? null : pounds * 100,
});

const kilo = (pounds: number) => [size('kilo', 'كيلو', '1 kg', pounds)];
const cleanKilo = (pounds: number) => [size('kilo', 'كيلو صافي', '1 kg, cleaned', pounds)];
const trayFor2 = (pounds: number) => size('for-2', 'قالب لفردين', 'Tray for 2', pounds);
const trayFor4 = (pounds: number) => size('for-4', 'قالب لـ 4 أفراد', 'Tray for 4', pounds);
const plateFor2 = (pounds: number) => size('for-2', 'طبق لفردين', 'Plate for 2', pounds);
const plateFor4 = (pounds: number) => size('for-4', 'طبق لـ 4 أفراد', 'Plate for 4', pounds);
// Her list gives these a price but no weight or size.
const noAmount = (pounds: number) => [size('one', 'اسأل عن الكمية', 'Ask about the amount', pounds)];

const product = (
  id: string, categoryId: string, ar: string, en: string, variants: Variant[],
  description?: { ar: string; en: string },
): Product => ({
  id, categoryId, name: { ar, en }, ...(description ? { description } : {}), images: productPhotos[id] ?? [], variants,
  noticeDays: 0, soldOut: false, hidden: false,
});

export const sampleCatalog: Catalog = {
  categories: [
    category('home', 1, 'أكل بيتي', 'Home meals'),
    category('ready', 2, 'جاهز على التسوية', 'Ready to cook'),
    category('mahashi', 3, 'محاشي', 'Mahshi'),
    category('healthy', 4, 'أكل صحي', 'Healthy food'),
    category('chocolate', 5, 'شوكولاتة وهدايا', 'Chocolate and gifts'),
    category('sweets', 6, 'حلويات', 'Sweets'),
  ],
  // Grouped by category, in the same order, because the menu page shows them in this order.
  products: [
    product('bechamel', 'home', 'بشاميل', 'Bechamel bake', [trayFor2(160), trayFor4(260)]),
    product('goulash', 'home', 'جلاش', 'Goulash (filo bake)', [trayFor2(160), trayFor4(260)]),
    product('goulash-chicken', 'home', 'جلاش فراخ', 'Chicken goulash (filo bake)', [trayFor4(260)]),
    product('goulash-cheese', 'home', 'جلاش مشكل جبن', 'Mixed cheese goulash (filo bake)', [trayFor4(260)]),
    product('roqaq', 'home', 'رقاق', 'Roqaq (layered flatbread bake)', [trayFor4(280)]),
    product('negresco', 'home', 'نجرسكو', 'Negresco pasta bake', [size('large', 'قالب كبير', 'Large tray', 350)]),
    product('dawood-basha', 'home', 'كفتة داود باشا مستوية', 'Dawood Basha kofta, cooked', kilo(350)),
    product('rice', 'home', 'رز مطبوخ', 'Cooked rice', [plateFor2(60), plateFor4(110)]),
    product('cooked-taro', 'home', 'قلقاس مطبوخ', 'Cooked taro', [plateFor2(100)]),
    product('cooked-beans', 'home', 'فاصوليا مطبوخة', 'Cooked green beans', [plateFor2(100)]),
    product('cooked-peas', 'home', 'بسلة مطبوخة', 'Cooked peas', [plateFor2(100)]),
    product('cooked-okra', 'home', 'بامية وسط مطبوخة', 'Cooked medium okra', [plateFor2(110)]),
    product('lentil-soup', 'home', 'شوربة عدس', 'Lentil soup', [plateFor2(110)]),
    product('besara', 'home', 'بصارة', 'Besara (fava bean dip)', [plateFor2(100)]),
    product('mesakaa', 'home', 'مسقعة', 'Mesakaa (eggplant)', [size('for-2', 'لفردين', 'For 2', 120)]),
    product('kishk-almaz', 'home', 'كشك ألماظ', 'Kishk Almaz', [size('for-2', 'لفردين', 'For 2', 100)]),
    product('tahini', 'home', 'طحينة خام', 'Raw tahini', noAmount(250)),

    product('peas', 'ready', 'بسلة', 'Green peas', cleanKilo(150)),
    product('peas-carrots', 'ready', 'بسلة وجزر', 'Peas and carrots', cleanKilo(140)),
    product('mixed-vegetables', 'ready', 'خضار مشكل', 'Mixed vegetables', cleanKilo(100),
      { ar: 'بسلة وفاصوليا وجزر وكوسة وبطاطس', en: 'Peas, green beans, carrots, zucchini and potatoes' }),
    product('taro', 'ready', 'قلقاس بالخضرة', 'Taro with greens', cleanKilo(110)),
    product('green-beans', 'ready', 'فاصوليا', 'Green beans', cleanKilo(80)),
    product('spinach', 'ready', 'سبانخ', 'Spinach', cleanKilo(80)),
    product('okra', 'ready', 'بامية زيرو', 'Baby okra', [size('plate', 'طبق 400 جم', '400 g plate', 75)]),
    product('molokhia', 'ready', 'ملوخية متفرزة', 'Frozen molokhia', [size('350g', '350 جم', '350 g', 50)]),
    product('molokhia-fresh', 'ready', 'ملوخية متخرطة فريش', 'Fresh chopped molokhia', noAmount(40)),
    product('zucchini', 'ready', 'كوسة متقورة للمحشي', 'Cored zucchini', kilo(60)),
    product('eggplant', 'ready', 'بادنجان متقور للمحشي', 'Cored eggplant', kilo(55)),
    product('peppers', 'ready', 'فلفل كوبي متقور للمحشي', 'Cored peppers', kilo(50)),
    product('potatoes', 'ready', 'بطاطس متقورة للمحشي', 'Cored potatoes', kilo(60)),
    product('mahshi-greens', 'ready', 'خضرة محشي متقطعة', 'Chopped greens for mahshi', [size('one', 'كيس', 'Bag', 20)]),
    product('mahshi-sauce', 'ready', 'تسبيكة محشي', 'Tomato sauce for mahshi', [size('half-kilo', 'نص كيلو', '500 g', 75)]),
    product('vine-leaves', 'ready', 'ورق عنب مسلوق ومتنضف', 'Vine leaves, boiled and cleaned', noAmount(180)),
    product('cabbage', 'ready', 'كرنب مسلوق', 'Boiled cabbage', [size('plate', 'طبق', 'Plate', 65)]),
    product('artichoke', 'ready', 'خرشوف متنضف', 'Cleaned artichoke', [size('one', 'الواحدة', 'Each', 15)]),
    product('tomato-sauce', 'ready', 'طماطم متسبكة', 'Cooked tomato sauce', kilo(50)),
    product('garlic-cloves', 'ready', 'توم فصوص', 'Garlic cloves', kilo(250)),
    product('garlic-minced', 'ready', 'توم مفروم', 'Minced garlic', kilo(250)),
    product('white-onion-minced', 'ready', 'بصل أبيض مفروم', 'Minced white onion', kilo(60)),
    product('red-onion-minced', 'ready', 'بصل أحمر مفروم', 'Minced red onion', kilo(60)),
    product('red-onion-rings', 'ready', 'بصل أحمر حلقات', 'Red onion rings', kilo(60)),
    product('sambousek', 'ready', 'سمبوسك', 'Sambousek', [
      size('cheese', 'كيلو جبنة', '1 kg, cheese', 250), size('meat', 'كيلو لحمة', '1 kg, meat', 250),
      size('pastrami', 'كيلو بسطرمة', '1 kg, pastrami', 350),
    ]),
    product('rice-kofta', 'ready', 'كفتة رز', 'Rice kofta', kilo(300)),
    product('grill-kofta', 'ready', 'كفتة جاهزة للشوي', 'Kofta ready to grill', kilo(350)),
    product('shish', 'ready', 'شيش متبل للشوي', 'Marinated shish, ready to grill', kilo(300)),
    product('pane', 'ready', 'بانيه متبل للتحمير', 'Marinated pané, ready to fry', kilo(300)),
    product('strips', 'ready', 'استربس كريسبي', 'Crispy strips', kilo(300)),

    product('mahshi-vine-leaves', 'mahashi', 'محشي ورق عنب', 'Stuffed vine leaves', kilo(160)),
    product('mahshi-cabbage', 'mahashi', 'محشي كرنب', 'Stuffed cabbage', kilo(140)),
    product('mahshi-zucchini', 'mahashi', 'محشي كوسة', 'Stuffed zucchini', kilo(110)),
    product('mahshi-eggplant', 'mahashi', 'محشي بادنجان', 'Stuffed eggplant', kilo(110)),
    product('mahshi-pepper', 'mahashi', 'محشي فلفل', 'Stuffed peppers', kilo(110)),
    product('mahshi-tomato', 'mahashi', 'محشي طماطم', 'Stuffed tomatoes', kilo(110)),
    product('mahshi-coloured-pepper', 'mahashi', 'محشي فلفل ألوان', 'Stuffed coloured peppers', kilo(110)),
    product('mahshi-onion', 'mahashi', 'محشي بصل', 'Stuffed onions', kilo(110)),
    product('mombar', 'mahashi', 'ممبار مسلوق', 'Mombar (stuffed sausage), boiled', kilo(250)),
    product('zucchini-meat', 'mahashi', 'كوسة محشية لحمة', 'Zucchini stuffed with meat', kilo(200)),
    product('potatoes-meat', 'mahashi', 'بطاطس محشية لحمة', 'Potatoes stuffed with meat', kilo(200)),

    product('names-chocolate', 'chocolate', 'شوكولاتة بالأسامي', 'Chocolate with names', [
      size('small', 'علبة صغيرة', 'Small box'), size('medium', 'علبة وسط', 'Medium box'),
      size('large', 'علبة كبيرة', 'Large box'),
    ]),
    product('flower-bouquet', 'chocolate', 'بوكيه ورد شوكولاتة', 'Chocolate flower bouquet',
      [size('one', 'بوكيه', 'Bouquet')]),
    product('chocolate-bars', 'chocolate', 'ألواح شوكولاتة', 'Chocolate bars', [size('one', 'لوح', 'Bar')]),

    product('chocolate-biscuits', 'sweets', 'بسكوت بالشوكولاتة', 'Chocolate biscuits', [size('one', 'علبة', 'Box')]),
    product('whole-grain-biscuits', 'sweets', 'بسكوت حبة كاملة', 'Whole grain biscuits', [size('one', 'علبة', 'Box')]),
  ],
};
