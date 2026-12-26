// Cuts, shrinks and cleans the home page photos. Her phone's location data is dropped on the way.
// Run: npx tsx scripts/home-photos.ts "../MEDIA"
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

type Crop = { left: number; top: number; width: number; height: number };
type Job = { from: string; to: string; crop?: Crop };

const crop = (left: number, top: number, width: number, height: number): Crop => ({ left, top, width, height });

const jobs: Job[] = [
  // Category covers: the four pictures the user chose.
  { from: 'home meal.jpg', to: 'covers/home.jpg', crop: crop(570, 940, 2880, 2160) }, // inside the bowl, so no checkered background
  { from: 'Ready to cook.jpg', to: 'covers/ready.jpg', crop: crop(0, 420, 1200, 900) },
  { from: 'mahshi.jpg', to: 'covers/mahashi.jpg', crop: crop(0, 200, 1000, 750) },
  { from: 'choclete and gifts.jpeg', to: 'covers/chocolate.jpg', crop: crop(60, 230, 1100, 825) },
  // Real photos of her food.
  { from: '1محاش جاهز.jpeg', to: 'mahshi-cabbage.jpg', crop: crop(0, 60, 676, 676) },
  { from: 'محاش جاهز.jpeg', to: 'mahshi-zucchini.jpg', crop: crop(450, 950, 620, 620) },
  { from: 'محاش جاهز.jpeg', to: 'mahshi-pepper.jpg', crop: crop(510, 470, 560, 460) },
  { from: 'fb-peas-and-taro-bags.jpg', to: 'peas.jpg', crop: crop(40, 60, 1030, 720) },
  { from: 'fb-peas-carrots-bags.jpg', to: 'peas-carrots.jpg' },
  { from: 'fb-taro-cubes-bags.jpg', to: 'taro.jpg' },
  { from: 'fb-cored-vegetables-for-mahshi.jpg', to: 'zucchini.jpg', crop: crop(20, 100, 540, 440) },
  { from: 'fb-cored-vegetables-for-mahshi.jpg', to: 'peppers.jpg', crop: crop(640, 130, 440, 360) },
  { from: 'fb-cored-vegetables-for-mahshi.jpg', to: 'potatoes.jpg', crop: crop(510, 310, 350, 290) },
  // Gifts and biscuits. Some are AI-made; the user chose to show them on dishes (26 December 2026).
  { from: 'fb-chocolate-names-box.jpg', to: 'names-chocolate.jpg' },
  { from: 'fb-chocolate-birthday-set-AI.jpg', to: 'names-chocolate-2.jpg', crop: crop(0, 230, 1254, 940) },
  { from: 'fb-chocolate-flower-card-AI.jpg', to: 'flower-bouquet.jpg', crop: crop(0, 420, 1154, 866) },
  { from: 'choclete .jpeg', to: 'chocolate-bars.jpg', crop: crop(0, 90, 812, 700) },
  { from: 'WhatsApp Image 2026-12-13 at 11.23.44 AM (1).jpeg', to: 'chocolate-biscuits.jpg', crop: crop(0, 200, 1024, 768) },
  { from: 'WhatsApp Image 2026-12-13 at 11.23.44 AM.jpeg', to: 'chocolate-biscuits-2.jpg', crop: crop(85, 0, 1365, 1024) },
  { from: 'WhatsApp Image 2026-12-13 at 11.23.44 AM (2).jpeg', to: 'chocolate-biscuits-3.jpg' },
  // Cut out of her poster, without the writing.
  { from: 'عرض بسكوت شكلاته حبه كامله.jpg', to: 'whole-grain-biscuits.jpg', crop: crop(25, 155, 588, 500) },
  { from: 'عرض بسكوت شكلاته حبه كامله.jpg', to: 'whole-grain-biscuits-2.jpg', crop: crop(424, 595, 600, 445) },
  // Decoration.
  { from: 'fb-cover-brand.jpg', to: 'decor/welcome.jpg', crop: crop(0, 560, 1536, 464) }, // below the writing, which has spelling mistakes
  { from: 'fb-chocolate-brand-box-AI.jpg', to: 'decor/special.jpg', crop: crop(0, 240, 1269, 952) },
  // Her posters, shown when a deal is opened.
  { from: 'عرض الخضار.jpeg', to: 'deals/five-bags-poster.jpg' },
  { from: 'عرض الشوكلاتات.jpeg', to: 'deals/ten-chocolates-poster.jpg' },
];

async function main() {
  const media = process.argv[2];
  if (!media) throw new Error('Give the MEDIA folder, like: npx tsx scripts/home-photos.ts "../MEDIA"');
  for (const { from, to, crop: area } of jobs) {
    const target = path.join('public/photos', to);
    await mkdir(path.dirname(target), { recursive: true });
    // Turned upright first, in its own step, so the crop numbers match what you see.
    const upright = await sharp(path.join(media, from)).rotate().toBuffer();
    const image = area ? sharp(upright).extract(area) : sharp(upright);
    const { width, height, size } = await image
      .resize({ width: 1200, withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toFile(target);
    console.log(`${to}  ${width}x${height}  ${Math.round(size / 1024)} KB`);
  }
}

main();
