import { animate } from 'motion/mini';

const SECONDS = 0.6;

/** A small round copy of the dish photo travels to the cart, so it is clear where the dish went. */
export function flyToCart(from: Element) {
  const cart = [...document.querySelectorAll('[data-cart-icon]')].find((icon) => icon.getBoundingClientRect().width > 0);
  if (!cart || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const start = from.getBoundingClientRect();
  const end = cart.getBoundingClientRect();
  const photo = from.closest('[data-dish]')?.querySelector('img')?.currentSrc;

  const ball = document.createElement('span');
  ball.className = 'pointer-events-none fixed top-0 size-12 rounded-full border-2 border-primary bg-primary bg-cover bg-center shadow-lg z-50';
  ball.style.left = '0'; // the places below are measured from the left of the screen, in both languages
  if (photo) ball.style.backgroundImage = `url("${photo}")`;
  document.body.append(ball);

  const place = (box: DOMRect, scale: number) => `translate(${box.x + box.width / 2 - 24}px, ${box.y + box.height / 2 - 24}px) scale(${scale})`;
  animate(ball, { transform: [place(start, 1), place(end, 0.3)], opacity: [1, 0.6] }, { duration: SECONDS, ease: [0.5, 0, 0.2, 1] });
  // By the clock and not by the end of the movement, which never comes in a hidden tab.
  setTimeout(() => ball.remove(), SECONDS * 1000);
}
