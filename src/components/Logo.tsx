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
      className={cn('focus-ring inline-flex items-center gap-2.5 rounded-md', className)}
    >
      <BugMark className="h-7 w-7 shrink-0 text-ink" />
      {showWordmark ? (
        <span className="font-serif text-[21px] leading-none tracking-[-0.02em] text-ink">
          DevHive
        </span>
      ) : null}
    </Link>
  );
}
