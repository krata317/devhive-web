import { useId } from 'react';
import { cn } from '@/lib/cn';

/**
 * The DevHive mark.
 *
 * It is the same insect as the avatar family — head set into a rounded body, six stub legs, two
 * antennae, a face — but drawn as a single continuous silhouette and given depth: an ember
 * gradient, a warm light from the upper left, and one honeycomb cell on the abdomen for the
 * "hive" in the name. No background is drawn, so it sits directly on the page.
 *
 * Colours come from `--mark-*` tokens, which flip for dark mode. The fallbacks are the light
 * values, so the mark is still correct if it is rendered outside the app (exported SVG, e-mail).
 */
export function BugMark({ className, title }: { className?: string; title?: string }) {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9_-]/g, '');
  const bodyId = `mark-body-${uid}`;
  const glowId = `mark-glow-${uid}`;
  const titleId = `mark-title-${uid}`;

  const body = `rgb(var(--mark-1, 251 143 73))`;
  const bodyMid = `rgb(var(--mark-2, 208 82 27))`;
  const bodyDeep = `rgb(var(--mark-3, 124 34 7))`;
  const cream = `rgb(var(--mark-cream, 249 207 178))`;
  const face = `rgb(var(--mark-face, 255 244 234))`;
  const pupil = `rgb(var(--mark-pupil, 87 26 5))`;

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-8 w-8', className)}
      role={title ? 'img' : 'presentation'}
      aria-hidden={title ? undefined : true}
      aria-labelledby={title ? titleId : undefined}
    >
      {title ? <title id={titleId}>{title}</title> : null}

      <defs>
        <linearGradient
          id={bodyId}
          x1="13"
          y1="8"
          x2="35"
          y2="43"
          gradientUnits="userSpaceOnUse"
        >
          <stop style={{ stopColor: body }} />
          <stop offset="0.42" style={{ stopColor: bodyMid }} />
          <stop offset="1" style={{ stopColor: bodyDeep }} />
        </linearGradient>
        <radialGradient
          id={glowId}
          cx="0"
          cy="0"
          r="1"
          gradientTransform="translate(17 22) rotate(55) scale(22)"
          gradientUnits="userSpaceOnUse"
        >
          <stop style={{ stopColor: cream }} stopOpacity="0.38" />
          <stop offset="1" style={{ stopColor: cream }} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Six stub legs, angled like the avatar's. Drawn first so they tuck under the body. */}
      <g fill={`url(#${bodyId})`}>
        <rect
          x="10.4"
          y="22.3"
          width="7.6"
          height="2.16"
          rx="1.08"
          transform="rotate(-18 14.2 23.4)"
        />
        <rect x="10" y="28.3" width="8" height="2.16" rx="1.08" transform="rotate(-4 14 29.4)" />
        <rect
          x="10.8"
          y="34.1"
          width="7.2"
          height="2.16"
          rx="1.08"
          transform="rotate(14 14.4 35.2)"
        />
        <rect
          x="30"
          y="22.3"
          width="7.6"
          height="2.16"
          rx="1.08"
          transform="rotate(18 33.8 23.4)"
        />
        <rect x="30" y="28.3" width="8" height="2.16" rx="1.08" transform="rotate(4 34 29.4)" />
        <rect
          x="30"
          y="34.1"
          width="7.2"
          height="2.16"
          rx="1.08"
          transform="rotate(-14 33.6 35.2)"
        />
      </g>

      <g stroke={`url(#${bodyId})`} strokeWidth="1.55" strokeLinecap="round">
        <path d="M22.9 10.2C21.4 7.8 19.2 5.9 16.6 4.6" />
        <path d="M25.1 10.2C26.6 7.8 28.8 5.9 31.4 4.6" />
      </g>
      <circle cx="15.9" cy="4.2" r="1.65" fill={cream} />
      <circle cx="32.1" cy="4.2" r="1.65" fill={cream} />

      <circle cx="24" cy="12.8" r="7.4" fill={`url(#${bodyId})`} />
      <ellipse cx="24" cy="29.4" rx="12.2" ry="14" fill={`url(#${bodyId})`} />
      <circle cx="24" cy="12.8" r="7.4" fill={`url(#${glowId})`} />
      <ellipse cx="24" cy="29.4" rx="12.2" ry="14" fill={`url(#${glowId})`} />

      {/* The hive cell. */}
      <path
        d="M24 29.2L26.45 30.6V33.4L24 34.8L21.55 33.4V30.6Z"
        fill={cream}
        fillOpacity="0.92"
      />

      <circle cx="21" cy="11.7" r="1.84" fill={face} />
      <circle cx="27" cy="11.7" r="1.84" fill={face} />
      <circle cx="21.4" cy="12.1" r="0.8" fill={pupil} />
      <circle cx="27.4" cy="12.1" r="0.8" fill={pupil} />
      <circle cx="20.9" cy="11.4" r="0.34" fill="#FFFFFF" />
      <circle cx="26.9" cy="11.4" r="0.34" fill="#FFFFFF" />
      <path
        d="M21.4 15.9Q24 17.7 26.6 15.9"
        stroke={face}
        strokeWidth="1.05"
        strokeLinecap="round"
      />
    </svg>
  );
}
