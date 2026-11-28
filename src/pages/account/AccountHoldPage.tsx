import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { CalendarClock, LogOut, ShieldCheck } from 'lucide-react';
import { authApi, errorMessage } from '@/lib/api';
import { queryKeys } from '@/features/queryKeys';
import { useAuth } from '@/providers/AuthProvider';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Button } from '@/components/ui/Button';
import { InlineError } from '@/components/ui/feedback';
import { Logo } from '@/components/Logo';
import { formatDateTime } from '@/lib/format';

/**
 * Shown instead of the application whenever the signed-in account has a deletion scheduled.
 * The session is valid — the account is simply closed to content until the request is
 * cancelled, which removes it entirely and restores access immediately.
 */
export function AccountHoldPage({ scheduledFor }: { scheduledFor: string }) {
  useDocumentTitle('Account scheduled for deletion');
  const { signOut, refresh } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cancel = async () => {
    setBusy(true);
    setError(null);
    try {
      await authApi.cancelAccountDeletion();
      await queryClient.invalidateQueries({ queryKey: queryKeys.me });
      await refresh();
      navigate('/buzz', { replace: true });
    } catch (cancelError) {
      setError(errorMessage(cancelError));
    } finally {
      setBusy(false);
    }
  };

  const leave = async () => {
    navigate('/', { replace: true });
    await signOut();
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-6 sm:px-6">
        <Logo />
        <button
          type="button"
          onClick={() => void leave()}
          className="focus-ring inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted transition-colors hover:bg-raised hover:text-ink"
        >
          <LogOut size={14} aria-hidden="true" />
          Sign out
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 pb-20 sm:px-6">
        <div className="panel panel-accent p-6 sm:p-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-danger/30 bg-danger/10 px-3 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-danger">
            <CalendarClock size={12} aria-hidden="true" />
            Deletion scheduled
          </span>

          <h1 className="mt-5 font-serif text-[32px] leading-[1.08] tracking-[-0.025em] text-ink sm:text-[38px]">
            Your account is scheduled for deletion.
          </h1>

          <p className="mt-3.5 text-[14.5px] leading-relaxed text-muted">
            Access to DevHive is paused while your deletion request is pending. Your account and
            personal data will be permanently removed on{' '}
            <strong className="font-semibold text-ink">{formatDateTime(scheduledFor)}</strong>.
          </p>

          <div className="mt-6 rounded-xl border border-line bg-raised/60 p-4">
            <p className="flex items-start gap-2.5 text-[13px] leading-relaxed text-muted">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              Changed your mind? Cancel the request to restore full access immediately — your posts,
              replies, and profile are still intact.
            </p>
          </div>

          {error ? (
            <div className="mt-4">
              <InlineError>{error}</InlineError>
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-2.5">
            <Button variant="primary" size="lg" loading={busy} onClick={() => void cancel()}>
              Cancel deletion &amp; restore access
            </Button>
            <Button variant="secondary" size="lg" onClick={() => void leave()}>
              Sign out
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
