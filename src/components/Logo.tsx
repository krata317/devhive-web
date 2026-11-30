import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { BugMark } from '@/components/BugMark';

export function Logo({
  className,
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <Link
      to="/"
      aria-label="DevHive home"
      className={cn('focus-ring group inline-flex items-center gap-2.5 rounded-md', className)}
    >
      <BugMark className="shrink-0" />
      {showWordmark ? (
        <span className="font-serif text-[26px] leading-none tracking-[-0.03em] text-ink">
          DevHive
        </span>
      ) : null}
    </Link>
  );
}
