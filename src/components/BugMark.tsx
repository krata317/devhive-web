import { useId } from 'react';
import { cn } from '@/lib/cn';

/**
 * The DevHive mark: a line-drawn bug, derived from the avatar family but reduced to a single
 * weight so it reads at 24px and at 512px. The body inherits the current text colour, so it is
 * legible on both themes; the antenna tips and the spot keep the brand ember.
 */
export function BugMark({
  className,
  title,
}: {
  className?: string;
  title?: string;
}) {
  const id = useId();

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-7 w-7', className)}
      role={title ? 'img' : 'presentation'}
      aria-hidden={title ? undefined : true}
      aria-labelledby={title ? id : undefined}
    >
      {title ? <title id={id}>{title}</title> : null}

      <g
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* antennae */}
        <path d="M19.6 11.4C17.6 7.7 15.3 5.7 12.2 4.7" />
        <path d="M28.4 11.4C30.4 7.7 32.7 5.7 35.8 4.7" />

        {/* legs */}
        <path d="M16.8 26H10.4" />
        <path d="M15.7 31.5H9.4" />
        <path d="M17.5 37L12.4 40" />
        <path d="M31.2 26H37.6" />
        <path d="M32.3 31.5H38.6" />
        <path d="M30.5 37L35.6 40" />

        {/* head and body */}
        <circle cx="24" cy="16" r="6.2" />
        <ellipse cx="24" cy="31" rx="8.4" ry="9.6" />
      </g>

      {/* eyes */}
      <circle cx="21.7" cy="15.3" r="1.15" fill="currentColor" />
      <circle cx="26.3" cy="15.3" r="1.15" fill="currentColor" />

      {/* brand accent */}
      <circle cx="24" cy="32.4" r="1.9" fill="#B8431F" />
      <circle cx="11.3" cy="4.2" r="1.5" fill="#B8431F" />
      <circle cx="36.7" cy="4.2" r="1.5" fill="#B8431F" />
    </svg>
  );
}
