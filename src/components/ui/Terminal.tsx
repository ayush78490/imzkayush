/* Terminal-flavoured text primitives used by every application. */
import { useTypewriter } from '../../state/hooks';

export function Cursor({ className }: { className?: string }) {
  return <span className={['cursor', className].filter(Boolean).join(' ')} aria-hidden="true" />;
}

/** "> COMMAND" heading that types itself out once. */
export function Prompt({
  text,
  as: Tag = 'h3',
  delay = 0,
  cursor = true,
  className,
}: {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p';
  delay?: number;
  cursor?: boolean;
  className?: string;
}) {
  const typed = useTypewriter(text, 32, delay);
  const done = typed.length === text.length;
  return (
    <Tag className={['prompt', className].filter(Boolean).join(' ')} aria-label={text}>
      <span className="prompt__caret" aria-hidden="true">
        &gt;
      </span>
      <span aria-hidden="true">{typed}</span>
      {cursor && <Cursor className={done ? 'cursor--idle' : undefined} />}
    </Tag>
  );
}

/** ASCII rule. */
export function Rule({ char = '─', label }: { char?: string; label?: string }) {
  return (
    <div className="rule" role="separator" aria-label={label}>
      {label && <span className="rule__label">{label}</span>}
      <span className="rule__line" aria-hidden="true" data-char={char} />
    </div>
  );
}

/** KEY: value row, used for profile / system readouts. */
export function Field({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="field">
      <dt className="field__k">{k}:</dt>
      <dd className="field__v">{children}</dd>
    </div>
  );
}

export function Tag({ children }: { children: React.ReactNode }) {
  return <span className="tag">{children}</span>;
}

/** Old-school segmented loading bar. value 0..1, or undefined for indeterminate. */
export function LoadingBar({ value, label, segments = 20 }: { value?: number; label?: string; segments?: number }) {
  const filled = value === undefined ? 0 : Math.round(value * segments);
  return (
    <div
      className={['lbar', value === undefined && 'lbar--indeterminate'].filter(Boolean).join(' ')}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value === undefined ? undefined : Math.round(value * 100)}
    >
      {Array.from({ length: segments }, (_, i) => (
        <span key={i} className={i < filled ? 'on' : undefined} style={{ '--i': i } as React.CSSProperties} />
      ))}
    </div>
  );
}
