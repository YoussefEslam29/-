'use client';

import { inView, stagger } from 'motion/react';
import { useAnimate } from 'motion/react-mini';
import { useEffect, useRef, type ReactNode } from 'react';

type Props = { children: ReactNode; className?: string; as?: 'div' | 'ul' | 'section'; each?: boolean };

/**
 * Rises gently into place the first time it scrolls into view. With `each`, its children come one after another.
 * The page arrives fully visible. Only parts still below the screen are hidden, once the script runs, so nothing
 * is ever missing on a slow phone or without JavaScript.
 */
export function Reveal({ children, className, as: Tag = 'div', each = false }: Props) {
  const [scope, animate] = useAnimate<HTMLDivElement & HTMLUListElement>();
  const shown = useRef(false);

  useEffect(() => {
    const root = scope.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (shown.current || still || root.getBoundingClientRect().top < window.innerHeight) return;

    const parts = each ? ([...root.children] as HTMLElement[]) : [root];
    const clear = () => parts.forEach((part) => part.removeAttribute('style'));
    for (const part of parts) {
      part.style.opacity = '0';
      part.style.transform = 'translateY(24px)';
    }
    const stop = inView(root, () => {
      shown.current = true;
      animate(parts, { opacity: 1, transform: 'translateY(0px)' },
        { duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: stagger(0.08) }).then(clear);
    }, { amount: 0.15 });

    return () => {
      stop();
      clear();
    };
  }, [animate, each, scope]);

  return <Tag ref={scope} className={className}>{children}</Tag>;
}
