import { getFormatter, getTranslations } from 'next-intl/server';

// Fixed sample values (not business figures) to verify locale formatting.
const SAMPLE_DATE = new Date(Date.UTC(2026, 0, 15, 8, 30));
const SAMPLE_AMOUNT = 12500;
const SAMPLE_NUMBER = 1234567;

export async function FormattingDemo() {
  const format = await getFormatter();
  const t = await getTranslations('Preview');

  const items = [
    { id: 'format-date', label: t('sampleDate'), value: format.dateTime(SAMPLE_DATE, 'long') },
    { id: 'format-amount', label: t('sampleAmount'), value: format.number(SAMPLE_AMOUNT, 'aed') },
    {
      id: 'format-number',
      label: t('sampleNumber'),
      value: format.number(SAMPLE_NUMBER, 'integer'),
    },
  ];

  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.id} className="border-border bg-card rounded-lg border p-4">
          <dt className="text-muted text-xs">{item.label}</dt>
          <dd data-testid={item.id} className="text-foreground mt-1 text-lg font-semibold">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
