import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { adminApi, errorMessage } from '@/lib/api';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { validateAdminPassword } from '@/lib/validation';
import { useToast } from '@/providers/ToastProvider';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/form';
import { InlineError } from '@/components/ui/feedback';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

/**
 * Operator password reset. The code goes to the address configured in the backend's
 * `ADMIN_EMAIL`; the terminal can only set the password once, at creation.
 */
export function AdminForgotPasswordPage() {
  useDocumentTitle('Admin password reset');
  const [step, setStep] = useState<'request' | 'complete'>('request');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const requestCode = async () => {
    setBusy(true);
    setError(null);
    try {
      await adminApi.requestPasswordReset();
      setStep('complete');
      toast.push({
        title: 'Code sent',
        description: 'Check the operator mailbox.',
        tone: 'success',
      });
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) {
      setError('Enter the six-digit code from the email.');
      return;
    }
    const policyError = validateAdminPassword(password);
    if (policyError) {
      setError(policyError);
      return;
    }
    if (password !== confirm) {
      setError('The new passwords do not match.');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await adminApi.completePasswordReset(code.trim(), password);
      toast.push({
        title: 'Password updated',
        description: 'Sign in with the new password.',
        tone: 'success',
      });
      navigate('/admin/login', { replace: true });
    } catch (resetError) {
      setError(errorMessage(resetError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-canvas">
      <div className="hero-wash pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="relative mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-12">
        <div className="mb-10 flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>

        <div className="mt-10 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-raised px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">
            <ShieldCheck size={10} aria-hidden="true" />
            Operator access
          </span>
        </div>
        <h1 className="mt-3 font-serif text-[30px] leading-[1.05] tracking-[-0.02em] text-ink">
          Reset the operator password
        </h1>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
          We&apos;ll email a code to the operator address.
        </p>

        {step === 'request' ? (
          <div className="card mt-6 space-y-4 p-5">
            {error ? <InlineError>{error}</InlineError> : null}
            <Button variant="primary" size="lg" fullWidth loading={busy} onClick={requestCode}>
              Email me a code
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="card mt-6 space-y-4 p-5" noValidate>
            <Field label="Code" htmlFor="admin-reset-code">
              <Input
                id="admin-reset-code"
                inputMode="numeric"
                maxLength={6}
                value={code}
                autoComplete="one-time-code"
                onChange={(event) => {
                  setCode(event.target.value.replace(/\D/g, ''));
                  setError(null);
                }}
              />
            </Field>

            <Field label="New password" htmlFor="admin-new-password" hint="At least 12 characters.">
              <Input
                id="admin-new-password"
                type="password"
                value={password}
                autoComplete="new-password"
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError(null);
                }}
              />
            </Field>

            <Field label="Confirm new password" htmlFor="admin-confirm-password">
              <Input
                id="admin-confirm-password"
                type="password"
                value={confirm}
                autoComplete="new-password"
                onChange={(event) => {
                  setConfirm(event.target.value);
                  setError(null);
                }}
              />
            </Field>

            {error ? <InlineError>{error}</InlineError> : null}

            <Button type="submit" variant="primary" size="lg" fullWidth loading={busy}>
              Set new password
            </Button>
          </form>
        )}

        <p className="mt-5 text-[11.5px] leading-relaxed text-subtle">
          <Link to="/admin/login" className="text-accent underline underline-offset-2">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
