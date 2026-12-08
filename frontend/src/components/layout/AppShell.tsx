import {
  Camera,
  Home,
  LayoutDashboard,
  LogIn,
  Menu,
  MessageSquareText,
  Sprout,
  UserCircle,
  UserPlus,
  X,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLanguage } from '../../app/LanguageContext';
import { LanguageToggle } from '../common/LanguageToggle';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { dict } = useLanguage();
  const location = useLocation();
  const isLanding = location.pathname === '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const primaryNav = [
    { to: '/', label: dict.nav.home, icon: Home },
    { to: '/dashboard', label: dict.nav.dashboard, icon: LayoutDashboard },
    { to: '/assistant', label: dict.nav.assistant, icon: MessageSquareText },
    { to: '/disease', label: dict.nav.disease, icon: Camera },
    { to: '/profile', label: dict.nav.profile, icon: UserCircle },
  ];

  const mobileBottomNav = [
    { to: '/dashboard', label: dict.nav.dashboard, icon: LayoutDashboard },
    { to: '/assistant', label: dict.nav.assistant, icon: MessageSquareText },
    { to: '/disease', label: dict.nav.disease, icon: Camera },
    { to: '/profile', label: dict.nav.profile, icon: UserCircle },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-agri-bg text-agri-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-agri-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {dict.nav.skipToContent}
      </a>

      <header className="sticky top-0 z-30 border-b border-agri-border bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3">
          <Link
            to="/"
            className="flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl pr-1"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-agri-primary text-white shadow-sm sm:h-10 sm:w-10">
              <Sprout className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-bold text-agri-primaryDark sm:text-base">
                {dict.brand.name}
              </span>
              <span className="block text-[11px] font-medium text-agri-muted sm:text-xs">
                {dict.brand.kannadaName}
              </span>
            </span>
          </Link>

          <nav
            aria-label={dict.nav.mainNavAria}
            className="hidden items-center gap-1 lg:flex"
          >
            {primaryNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  [
                    'inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-sm font-semibold transition-colors xl:px-3',
                    isActive
                      ? 'bg-agri-secondary text-agri-primaryDark'
                      : 'text-agri-muted hover:bg-agri-bg hover:text-agri-ink',
                  ].join(' ')
                }
              >
                <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <LanguageToggle />
            <Link
              to="/login"
              className="hidden min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-xl border border-agri-primary/30 bg-white px-3 py-1.5 text-sm font-semibold text-agri-primary transition-colors hover:bg-agri-secondary sm:inline-flex"
            >
              {dict.nav.login}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-drawer-nav"
              aria-label={mobileMenuOpen ? dict.nav.menuClose : dict.nav.menuOpen}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-agri-border bg-white text-agri-ink transition-colors hover:bg-agri-secondary lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen ? (
          <nav
            id="mobile-drawer-nav"
            aria-label={dict.nav.mobileNavAria}
            className="border-t border-agri-border bg-white px-3 py-3 lg:hidden sm:px-4"
          >
            <div className="mx-auto grid max-w-6xl gap-1.5 sm:grid-cols-2">
              {primaryNav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    [
                      'flex min-h-[44px] items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                      isActive
                        ? 'bg-agri-secondary text-agri-primaryDark'
                        : 'text-agri-ink hover:bg-agri-bg',
                    ].join(' ')
                  }
                >
                  <item.icon className="h-4 w-4 shrink-0 text-agri-primary" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  [
                    'flex min-h-[44px] items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                    isActive
                      ? 'bg-agri-secondary text-agri-primaryDark'
                      : 'text-agri-ink hover:bg-agri-bg',
                  ].join(' ')
                }
              >
                <LogIn className="h-4 w-4 shrink-0 text-agri-primary" aria-hidden="true" />
                <span>{dict.nav.login}</span>
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  [
                    'flex min-h-[44px] items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                    isActive
                      ? 'bg-agri-secondary text-agri-primaryDark'
                      : 'text-agri-ink hover:bg-agri-bg',
                  ].join(' ')
                }
              >
                <UserPlus className="h-4 w-4 shrink-0 text-agri-primary" aria-hidden="true" />
                <span>{dict.nav.register}</span>
              </NavLink>
            </div>
          </nav>
        ) : null}
      </header>

      <main
        id="main-content"
        className={[
          'mx-auto w-full max-w-6xl flex-1 px-3 py-5 sm:px-4 sm:py-7',
          !isLanding ? 'pb-24 lg:pb-8' : 'pb-10',
        ].join(' ')}
      >
        {children}
      </main>

      <footer
        className={[
          'border-t border-agri-border bg-white px-3 py-6 text-sm text-agri-muted sm:px-4',
          !isLanding ? 'pb-24 lg:pb-6' : '',
        ].join(' ')}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-agri-ink">{dict.landing.footerSummary}</p>
            <p className="mt-1 text-xs">{dict.landing.footerDisclaimer}</p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-semibold text-agri-primary">
            <Link to="/login" className="whitespace-nowrap hover:underline">
              {dict.nav.login}
            </Link>
            <Link to="/register" className="whitespace-nowrap hover:underline">
              {dict.nav.register}
            </Link>
            <Link to="/dashboard" className="whitespace-nowrap hover:underline">
              {dict.nav.dashboard}
            </Link>
          </div>
        </div>
      </footer>

      {!isLanding ? (
        <nav
          aria-label={dict.nav.mobileNavAria}
          className="fixed bottom-0 left-0 right-0 z-30 border-t border-agri-border bg-white shadow-nav lg:hidden"
        >
          <div className="mx-auto grid max-w-lg grid-cols-4">
            {mobileBottomNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    'flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors',
                    isActive
                      ? 'bg-agri-secondary/70 text-agri-primaryDark'
                      : 'text-agri-muted hover:text-agri-ink',
                  ].join(' ')
                }
              >
                <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="max-w-full truncate">{item.label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      ) : null}
    </div>
  );
}
