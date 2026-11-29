import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react';
import { adminApi, ADMIN_USERNAME, errorMessage } from '@/lib/api';
import { queryKeys } from '@/features/queryKeys';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/form';
import { InlineError } from '@/components/ui/feedback';
import { ConnectionBanner } from '@/components/layout/ConnectionBanner';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { useAdminMe } from '@/features/admin/queries';

export function AdminLoginPage() {
  useDocumentTitle('Admin sign in');
  const [username, setUsername] = useState(ADMIN_USERNAME);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const me = useAdminMe();

  if (me.data) return <Navigate to="/admin" replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter the operator username and password.');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await adminApi.login(username.trim(), password);
      await queryClient.invalidateQueries({ queryKey: queryKeys.adminMe });
      navigate('/admin', { replace: true });
    } catch (loginError) {
      setError(errorMessage(loginError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-canvas">
      <ConnectionBanner />
      <div className="hero-wash pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />

      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-6 sm:px-6">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="relative flex flex-1 items-center justify-center px-4 pb-20 sm:px-6">
        <div className="w-full max-w-[380px]">
          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-surface text-accent shadow-soft">
            <ShieldCheck size={20} strokeWidth={1.9} aria-hidden="true" />
          </div>

          <p className="eyebrow">Restricted</p>
          <h1 className="mt-3 font-serif text-[36px] leading-[0.95] tracking-[-0.03em] text-ink">
            Admin console
          </h1>
          <p className="mt-3 text-[13px] leading-relaxed text-muted">
            Operator credentials only.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
            <Field label="Username" htmlFor="admin-username">
              <Input
                id="admin-username"
                value={username}
                autoComplete="username"
                autoCapitalize="none"
                onChange={(event) => {
                  setUsername(event.target.value);
                  setError(null);
                }}
                invalid={Boolean(error)}
              />
            </Field>

            <Field label="Password" htmlFor="admin-password">
              <Input
                id="admin-password"
                type="password"
                value={password}
                autoComplete="current-password"
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError(null);
                }}
                invalid={Boolean(error)}
              />
            </Field>

            {error ? <InlineError>{error}</InlineError> : null}

            <Button type="submit" variant="primary" size="lg" fullWidth loading={busy}>
              Sign in
            </Button>
          </form>

          <p className="mt-6 text-[11.5px] leading-relaxed text-subtle">
            Forgotten the password?{' '}
            <Link to="/admin/forgot-password" className="link-quiet">
              Reset it by email
            </Link>
            . That signs out every other operator session.
          </p>
        </div>
      </main>
    </div>
  );
}
