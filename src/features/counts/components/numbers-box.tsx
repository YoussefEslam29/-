import { useTranslations } from 'next-intl';
import type { summary } from '../rules';

type Props = Pick<ReturnType<typeof summary>, 'visit' | 'send' | 'occasion'> & { dishes: { id: string; name: string; count: number }[] };

export function NumbersBox({ dishes, ...counts }: Props) {
  const t = useTranslations('Admin.numbers');
  const rows = [['visit', counts.visit], ['send', counts.send], ['occasion', counts.occasion]] as const;

  return (
    <section className="space-y-3 rounded-3xl border bg-card p-5">
      <h2 className="font-heading text-2xl font-bold">{t('title')}</h2>
      <table className="w-full text-start">
        <thead className="text-sm text-muted-foreground">
          <tr>
            <td />
            {(['today', 'week', 'month'] as const).map((span) => <th key={span} scope="col" className="pb-1 text-center font-medium">{t(span)}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, spans]) => (
            <tr key={name} className="border-t">
              <th scope="row" className="py-2.5 text-start font-medium">{t(name)}</th>
              {spans.map((count, index) => <td key={index} className="text-center text-lg font-bold tabular-nums">{count}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {dishes.length > 0 && (
        <div>
          <h3 className="font-bold">{t('dishes')}</h3>
          <ol>
            {dishes.map(({ id, name, count }) => <li key={id} className="flex justify-between border-t py-2"><span>{name}</span><span className="font-bold tabular-nums">{count}</span></li>)}
          </ol>
        </div>
      )}
      <p className="text-sm text-muted-foreground">{t('note')}</p>
    </section>
  );
}
