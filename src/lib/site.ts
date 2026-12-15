export const site = {
  whatsapp: '201210582937',
  phoneDisplay: '+20 12 10582937',
  phoneHref: 'tel:+201210582937',
  facebook: 'https://www.facebook.com/profile.php?id=61578144632708',
};

export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${site.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
