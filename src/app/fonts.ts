import { Aref_Ruqaa, Cormorant_Garamond, Tajawal } from 'next/font/google';

const aref = Aref_Ruqaa({ subsets: ['arabic', 'latin'], weight: ['400', '700'], variable: '--font-aref' });
const tajawal = Tajawal({ subsets: ['arabic', 'latin'], weight: ['400', '500', '700'], variable: '--font-tajawal' });
const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-cormorant' });

export const fontClasses = [aref.variable, tajawal.variable, cormorant.variable];
