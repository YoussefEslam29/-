import type { Preview } from '@storybook/nextjs-vite';
import { NextIntlClientProvider } from 'next-intl';
import { fontClasses } from '../src/app/fonts';
import '../src/app/globals.css';
import ar from '../src/messages/ar.json';
import en from '../src/messages/en.json';

const preview: Preview = {
  globalTypes: {
    locale: { toolbar: { title: 'Language', items: ['ar', 'en'], dynamicTitle: true } },
    theme: { toolbar: { title: 'Theme', items: ['light', 'dark'], dynamicTitle: true } },
  },
  initialGlobals: { locale: 'ar', theme: 'light' },
  decorators: [
    (Story, context) => {
      const locale = context.globals.locale as 'ar' | 'en';
      const root = document.documentElement;
      root.lang = locale;
      root.dir = locale === 'ar' ? 'rtl' : 'ltr';
      root.classList.add(...fontClasses);
      root.classList.toggle('dark', context.globals.theme === 'dark');

      return (
        <NextIntlClientProvider locale={locale} messages={locale === 'ar' ? ar : en} timeZone="Africa/Cairo">
          <div className="max-w-sm bg-background p-4 font-sans text-foreground">
            <Story />
          </div>
        </NextIntlClientProvider>
      );
    },
  ],
};

export default preview;
