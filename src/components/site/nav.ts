/**
 * The `aria-current` value of a navigation link: 'page' on the page itself, 'true' inside its section.
 * `pathname` has no language prefix. It is undefined while the address is not known yet.
 */
export function currentMark(href: string, pathname: string | undefined): 'page' | 'true' | undefined {
  if (pathname === href) return 'page';
  // Products are opened from the menu, but their address is /p/…
  const inMenu = pathname?.startsWith('/menu/') || pathname?.startsWith('/p/');
  return href === '/menu' && inMenu ? 'true' : undefined;
}
