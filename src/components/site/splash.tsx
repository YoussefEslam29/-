import { useTranslations } from 'next-intl';
import styles from './splash.module.css';

const HEART = 'M100 102 C72 86 52 68 57 46 C62 26 90 24 100 48 C110 24 138 26 143 46 C148 68 128 86 100 102 Z';
const POT = [
  'M92 148 C92 137 108 137 108 148',
  'M54 164 C76 143 124 143 146 164',
  'M44 166 H156',
  'M54 168 L58 196 Q61 210 77 210 H123 Q139 210 142 196 L146 168',
  'M55 176 C38 172 37 192 57 189',
  'M145 176 C162 172 163 192 143 189',
];

export function Splash() {
  const t = useTranslations('Splash');

  return (
    <div className={styles.loader} role="status">
      <svg className={styles.art} viewBox="0 0 200 220" aria-hidden="true">
        <defs>
          <clipPath id="splash-heart"><path d={HEART} /></clipPath>
        </defs>
        <g className={styles.chocolate}>
          <g clipPath="url(#splash-heart)">
            <rect className={styles.fill} x="48" y="24" width="104" height="82" />
            <path className={styles.drizzle} pathLength={1} d="M150 50 C136 68 130 42 116 60 S96 74 88 56 S66 72 52 54" />
          </g>
          <path className={styles.heart} pathLength={1} d="M100 102 C72 86 52 68 57 46 C62 26 90 24 100 48" />
          <path className={styles.heart} pathLength={1} d="M100 102 C128 86 148 68 143 46 C138 26 110 24 100 48" />
        </g>
        <path className={styles.rise} pathLength={1} d="M100 134 C88 124 112 114 100 102" />
        <path className={styles.wisp} d="M78 142 C70 134 84 126 76 116" />
        <path className={styles.wispLate} d="M122 142 C130 134 116 126 124 116" />
        {POT.map((d) => <path key={d} className={styles.pot} pathLength={1} d={d} />)}
      </svg>
      <p className={styles.name}>{t('name')}</p>
      <p className={styles.slogan}>{t('slogan')}</p>
      <p className={styles.slow}>{t('slow')}</p>
      <span className="sr-only">{t('loading')}</span>
    </div>
  );
}
