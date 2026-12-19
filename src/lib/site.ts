/** What the site starts with. The dashboard can change the number and the group; `getSettings()` has the live ones. */
export const site = {
  whatsapp: '201210582937',
  facebook: 'https://www.facebook.com/profile.php?id=61578144632708',
  /** Her WhatsApp group. Empty hides the card, for example if she resets the link. */
  group: 'https://chat.whatsapp.com/EhCbfvDdlUUAJnQ5xx6UCa',
};

export function whatsappUrl(number: string, message?: string): string {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** The address of the site, without a slash at the end. */
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
