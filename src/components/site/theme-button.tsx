'use client';

import { Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';

export function ThemeButton() {
  const t = useTranslations('Nav');
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button type="button" aria-label={t('theme')}
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      className="flex min-h-11 min-w-11 items-center justify-center rounded-full border transition-colors hover:bg-accent">
      {/* CSS picks the icon, so server and browser render the same markup */}
      <Moon className="size-5 dark:hidden" aria-hidden="true" />
      <Sun className="hidden size-5 dark:block" aria-hidden="true" />
    </button>
  );
}
