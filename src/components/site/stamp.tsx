import { useTranslations } from 'next-intl';

/** Her round gold stamp. It stands in for a missing photo, so it is decoration and hidden from screen readers. */
export function Stamp() {
  const t = useTranslations('Photo');

  return (
    <div className="@container size-full bg-[#4a2c1d] text-[#e7c46a]" aria-hidden="true">
      <div className="flex size-full flex-col items-center justify-center gap-1">
        <svg viewBox="0 0 100 100" className="w-4/5 max-w-32 @min-[8rem]:w-3/5">
          <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray="0 7.07" />
          <circle cx="50" cy="50" r="39" fill="#2b1b14" stroke="currentColor" strokeWidth="1.2" />
          <g fill="currentColor" textAnchor="middle" className="font-heading text-[19px] font-bold">
            <text x="50" y="47">صُنّاع</text>
            <text x="50" y="68">السعادة</text>
          </g>
        </svg>
        <span className="hidden text-xs font-medium text-[#f1e7d3] @min-[8rem]:block">{t('soon')}</span>
      </div>
    </div>
  );
}
