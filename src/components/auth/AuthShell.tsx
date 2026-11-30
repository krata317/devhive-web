import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { ConnectionBanner } from '@/components/layout/ConnectionBanner';

interface AuthShellProps {
  title: string;
  description: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  backTo?: string;
  backLabel?: string;
}

export function AuthShell({
  title,
  description,
  children,
  footer,
  backTo = '/',
  backLabel = 'Back home',
}: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <ConnectionBanner />

      {/* The banner's height is never assumed: it is absent most of the time and wraps to two
          lines on a narrow screen. The row simply takes whatever is left of the viewport and
          grows past it when the form is taller, so the left panel always reaches the bottom. */}
      <div className="flex-1 lg:grid lg:grid-cols-[1.02fr_0.98fr]">
        <aside className="relative hidden overflow-hidden border-r border-line bg-surface lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="hero-wash pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="hero-grid pointer-events-none absolute inset-0 opacity-50"
          aria-hidden="true"
        />

        <div className="relative">
          <Logo />
        </div>

        <div className="relative max-w-md">
          <p className="eyebrow">For people who build</p>
          <p className="display mt-5 text-[clamp(2.4rem,3.6vw,3.4rem)]">
            Read less.
            <br />
            Know more.
          </p>
          <p className="mt-5 text-[13.5px] leading-relaxed text-muted">
            The conversations, reporting and projects that matter — gathered in one place and left
            alone.
          </p>
        </div>

        <p className="relative font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
          DevHive · A quieter place to keep up
        </p>
      </aside>

      <div className="flex min-h-[70vh] flex-col px-4 py-10 sm:px-8 lg:min-h-0 lg:justify-center lg:px-16 xl:px-24">
        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center lg:flex-none">
          <div className="flex items-center justify-between lg:hidden">
            <Logo />
          </div>

          <div className="mt-10 flex items-center justify-between gap-4 lg:mt-0">
            <div>
              <h1 className="font-serif text-[30px] leading-[1.05] tracking-[-0.02em] text-ink">
                {title}
              </h1>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{description}</p>
            </div>
          </div>

          <div className="mt-7">{children}</div>

          {footer ? <div className="mt-6 text-[12.5px] text-muted">{footer}</div> : null}

          <Link
            to={backTo}
            className="focus-ring mt-10 inline-flex w-fit items-center gap-1.5 rounded-lg text-[12px] font-medium text-subtle transition-colors hover:text-ink"
          >
            <ArrowLeft size={13} aria-hidden="true" />
            {backLabel}
          </Link>
        </div>
      </div>
      </div>
    </div>
  );
}

export function OtpInput({
  value,
  onChange,
  invalid,
  id = 'otp',
}: {
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  id?: string;
}) {
  return (
    <input
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 6))}
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern="\d{6}"
      maxLength={6}
      placeholder="000000"
      aria-label="Six-digit verification code"
      aria-invalid={invalid || undefined}
      className="field h-14 text-center font-mono text-[22px] tracking-[0.42em] placeholder:text-lineStrong"
    />
  );
}

export function StepDots({ step, total }: { step: number; total: number }) {
  return (
    <div className="mb-5 flex items-center gap-1.5" aria-label={`Step ${step} of ${total}`}>
      {Array.from({ length: total }).map((_, index) => (
        <span
          key={index}
          className={
            index + 1 <= step
              ? 'h-1 flex-1 rounded-full bg-accent transition-colors duration-300'
              : 'h-1 flex-1 rounded-full bg-line transition-colors duration-300'
          }
        />
      ))}
    </div>
  );
}
