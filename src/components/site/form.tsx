import { useId, type ComponentProps, type ReactNode } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type Shared = { label: ReactNode; hint?: string; error?: string };
type Control = { id: string; 'aria-describedby'?: string; 'aria-invalid'?: true };

const box = 'h-auto min-h-11 bg-card md:text-base dark:bg-card';

/** The label, the box, and under it the mistake or a hint. A screen reader reads all three together. */
function Field({ label, hint, error, children }: Shared & { children: (control: Control) => ReactNode }) {
  const id = useId();
  const note = error ?? hint;

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      {children({ id, 'aria-describedby': note ? `${id}-note` : undefined, 'aria-invalid': error ? true : undefined })}
      {note && <p id={`${id}-note`} className={cn('text-sm', error ? 'font-medium text-destructive' : 'text-muted-foreground')}>{note}</p>}
    </div>
  );
}

export function TextBox({ label, hint, error, className, ...props }: Shared & ComponentProps<'input'>) {
  return <Field label={label} hint={hint} error={error}>{(control) => <Input {...control} {...props} className={cn(box, className)} />}</Field>;
}

const plain = cn('w-full rounded-lg border border-input px-2.5 py-2 text-base outline-none',
  'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive', box);

export function AreaBox({ label, hint, error, className, ...props }: Shared & ComponentProps<'textarea'>) {
  return <Field label={label} hint={hint} error={error}>{(control) => <textarea rows={3} {...control} {...props} className={cn(plain, className)} />}</Field>;
}

export function SelectBox({ label, hint, error, className, ...props }: Shared & ComponentProps<'select'>) {
  return <Field label={label} hint={hint} error={error}>{(control) => <select {...control} {...props} className={cn(plain, className)} />}</Field>;
}

export function CheckBox({ label, hint, error, ...props }: Shared & Omit<ComponentProps<'input'>, 'type'>) {
  const id = useId();
  const note = error ?? hint;

  return (
    <div>
      <label className="flex min-h-11 items-center gap-3 font-medium">
        <input type="checkbox" {...props} aria-describedby={note ? id : undefined} aria-invalid={error ? true : undefined} className="size-5 shrink-0 accent-primary" />
        {label}
      </label>
      {note && <p id={id} className={cn('text-sm', error ? 'font-medium text-destructive' : 'text-muted-foreground')}>{note}</p>}
    </div>
  );
}
