// Real photos of her food, and the covers the user chose. Files are made by scripts/home-photos.ts.
// A dish gets a photo here only after someone has checked that the picture really shows that dish.

export const productPhotos: Record<string, string[]> = {
  'mahshi-cabbage': ['/photos/mahshi-cabbage.jpg'],
  'mahshi-zucchini': ['/photos/mahshi-zucchini.jpg'],
  'mahshi-pepper': ['/photos/mahshi-pepper.jpg'],
  peas: ['/photos/peas.jpg'],
  'peas-carrots': ['/photos/peas-carrots.jpg'],
  zucchini: ['/photos/zucchini.jpg'],
  peppers: ['/photos/peppers.jpg'],
  potatoes: ['/photos/potatoes.jpg'],
};

export const categoryPhotos: Record<string, string> = {
  home: '/photos/covers/home.jpg',
  ready: '/photos/covers/ready.jpg',
  mahashi: '/photos/covers/mahashi.jpg',
  chocolate: '/photos/covers/chocolate.jpg',
};
