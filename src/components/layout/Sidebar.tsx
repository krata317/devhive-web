import { useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Code2,
  Compass,
  LogOut,
  MessageSquare,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Shield,
  User,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useClickOutside } from '@/hooks/useClickOutside';
import { useAuth } from '@/providers/AuthProvider';
import { useUnreadCount } from '@/features/notifications/queries';
import { Avatar } from '@/components/ui/Avatar';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from './ThemeToggle';

const PRIMARY_NAV = [
  { to: '/buzz', label: 'Buzz', icon: MessageSquare },
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/technology', label: 'Technology', icon: Newspaper },
  { to: '/development', label: 'Development', icon: Code2 },
  { to: '/security', label: 'Security', icon: Shield },
] as const;

const SECONDARY_NAV = [
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/settings', label: 'Settings', icon: Settings },
] as const;

function UnreadBadge({ count, collapsed }: { count: number; collapsed: boolean }) {
  if (count <= 0) return null;

  if (collapsed) {
    return (
      <span
        className="absolute right-1 top-1 h-2 w-2 rounded-full bg-accent ring-2 ring-surface"
        aria-hidden="true"
      />
    );
  }

  return (
    <span className="ml-auto rounded-full bg-accent/12 px-2 py-0.5 font-mono text-[10.5px] font-semibold leading-none tabular-nums text-accent">
      {count > 99 ? '99+' : count}
    </span>
  );
}

export function NavItem({
  to,
  label,
  icon: Icon,
  badge,
  collapsed,
  onNavigate,
}: {
  to: string;
  label: string;
  icon: typeof Bell;
  badge?: number;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      aria-label={label}
      data-tooltip={collapsed ? label : undefined}
      className={cn('nav-link', collapsed && 'justify-center px-0')}
    >
      {({ isActive }) => (
        <>
          <span
            className={cn(
              'relative flex h-7 w-7 items-center justify-center rounded-md transition-colors',
              isActive ? 'text-accent' : 'text-subtle',
            )}
          >
            <Icon size={17} strokeWidth={isActive ? 2.2 : 1.85} aria-hidden="true" />
            {badge ? <UnreadBadge count={badge} collapsed={Boolean(collapsed)} /> : null}
          </span>
          {!collapsed ? (
            <>
              <span className={cn('truncate', isActive && 'font-semibold text-ink')}>{label}</span>
              {badge ? <UnreadBadge count={badge} collapsed={false} /> : null}
            </>
          ) : null}
        </>
      )}
    </NavLink>
  );
}

function AccountMenu({ collapsed }: { collapsed: boolean }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useClickOutside(rootRef, () => setOpen(false), open);

  const leave = async () => {
    setOpen(false);
    // Leave the protected area first so clearing the session doesn't bounce to /login.
    navigate('/', { replace: true });
    await signOut();
  };

  if (!user) {
    if (collapsed) {
      return (
        <Link
          to="/login"
          aria-label="Sign in"
          data-tooltip="Sign in"
          className="focus-ring mx-auto flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:border-lineStrong hover:text-ink"
        >
          <User size={16} />
        </Link>
      );
    }

    // The expanded sidebar carries the invitation in the card above this slot, so a second
    // pair of buttons here would just repeat it.
    return null;
  }

  return (
    <div className="relative" ref={rootRef}>
      {open ? (
        <div
          role="menu"
          className={cn(
            'absolute z-50 mb-2 animate-scale-in overflow-hidden rounded-xl border border-line bg-surface p-1 shadow-lift',
            collapsed ? 'bottom-0 left-full ml-2 w-48' : 'bottom-full left-0 right-0',
          )}
        >
          <Link
            to={`/users/${user.username}`}
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-raised"
          >
            <User size={14} className="text-subtle" /> View profile
          </Link>
          <Link
            to="/settings"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-raised"
          >
            <Settings size={14} className="text-subtle" /> Settings
          </Link>
          <div className="my-1 h-px bg-line" />
          <button
            type="button"
            role="menuitem"
            onClick={() => void leave()}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-muted transition-colors hover:bg-raised hover:text-ink"
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        data-tooltip={collapsed ? user.displayName : undefined}
        className={cn(
          'focus-ring flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left transition-colors hover:bg-raised/70',
          collapsed && 'justify-center p-1',
        )}
      >
        <Avatar src={user.avatarUrl} name={user.displayName} size="sm" />
        {!collapsed ? (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold leading-tight text-ink">
              {user.displayName}
            </span>
            <span className="block truncate font-mono text-[11px] leading-tight text-subtle">
              @{user.username}
            </span>
          </span>
        ) : null}
      </button>
    </div>
  );
}

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const { isAuthenticated } = useAuth();
  const unread = useUnreadCount();
  const unreadCount = unread.data ?? 0;

  return (
    <aside
      className={cn(
        'sticky top-0 z-40 hidden h-screen shrink-0 flex-col border-r border-line bg-surface/80 py-5 backdrop-blur-xl transition-[width,padding] duration-200 ease-out lg:flex',
        collapsed ? 'w-[76px] px-2.5' : 'w-[236px] px-3.5 xl:w-[248px]',
      )}
      data-collapsed={collapsed}
    >
      <div
        className={cn(
          'flex items-center gap-2',
          collapsed ? 'flex-col' : 'justify-between pl-2 pr-1',
        )}
      >
        <Logo showWordmark={!collapsed} />

        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          aria-controls="app-sidebar-nav"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          data-tooltip={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn(
            'focus-ring inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md',
            'text-subtle transition-colors hover:bg-raised hover:text-ink active:scale-95',
          )}
        >
          {collapsed ? (
            <PanelLeftOpen size={15} aria-hidden="true" />
          ) : (
            <PanelLeftClose size={15} aria-hidden="true" />
          )}
        </button>
      </div>

      <nav id="app-sidebar-nav" aria-label="Primary" className="mt-7 space-y-1">
        {!collapsed ? <p className="px-3 pb-1.5 stat-label">Read</p> : null}
        {PRIMARY_NAV.map((item) => (
          <NavItem key={item.to} {...item} collapsed={collapsed} />
        ))}
      </nav>

      {/* Notifications and settings are personal, so they only exist once there is an account
          to open them for. */}
      {isAuthenticated ? (
        <>
          <div className={cn('my-4 h-px bg-line', collapsed && 'mx-1')} />

          <nav aria-label="Your account" className="space-y-1">
            {!collapsed ? <p className="px-3 pb-1.5 stat-label">You</p> : null}
            {SECONDARY_NAV.map((item) => (
              <NavItem
                key={item.to}
                {...item}
                collapsed={collapsed}
                badge={item.to === '/notifications' ? unreadCount : undefined}
              />
            ))}
          </nav>
        </>
      ) : null}

      <div className="mt-auto space-y-3 pt-6">
        {!isAuthenticated && !collapsed ? (
          <div className="rounded-xl border border-line bg-raised/50 p-3.5">
            <p className="font-serif text-[15px] leading-tight text-ink">Pull up a chair.</p>
            <p className="mt-1 text-[12px] leading-relaxed text-muted">
              Join to post, reply and follow the people building alongside you.
            </p>
            <div className="mt-2.5 flex items-center gap-3">
              <Link
                to="/register"
                className="focus-ring inline-flex items-center gap-1 text-[12px] font-medium text-accent hover:text-ink"
              >
                Create an account
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="focus-ring text-[12px] font-medium text-muted hover:text-ink"
              >
                Sign in
              </Link>
            </div>
          </div>
        ) : null}

        <div
          className={cn(
            'flex items-center',
            collapsed ? 'flex-col gap-1.5' : 'justify-between px-1.5',
          )}
        >
          <span
            className={cn(
              'font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-subtle',
              collapsed && 'sr-only',
            )}
          >
            Appearance
          </span>
          <ThemeToggle />
        </div>

        <AccountMenu collapsed={collapsed} />
      </div>
    </aside>
  );
}
