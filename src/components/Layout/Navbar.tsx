import { useEffect, useState } from 'react';
import { Download, Menu, Moon, Sun, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button-variants';
import { useTheme } from '@/hooks/theme';
import { useSiteDataContext } from '@/hooks/useSiteDataContext';
import { cn, normalizeMediaUrl } from '@/lib/utils';
import { FALLBACK_PROFILE_IMAGE } from '@/lib/utils';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const site = useSiteDataContext();
  const fullName = site.siteName;
  const resolvedCv = normalizeMediaUrl(site.profile?.cvUrl);
  const resolvedAvatar = normalizeMediaUrl(site.profile?.avatarUrl) || FALLBACK_PROFILE_IMAGE;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const navLinks = [
    ...(site.hasProjects ? [{ to: '/projets', label: 'Catalogue' }] : []),
    ...site.sections,
  ];
  const hasHeaderActions = Boolean((site.hasCv && resolvedCv) || site.hasContact);
  const hasMobileNav = navLinks.length > 0 || hasHeaderActions;

  return (
    <header
      className={cn(
        'fixed top-0 right-0 left-0 z-50 transition-all duration-300',
        scrolled || mobileOpen
          ? 'border-b border-white/10 bg-[#08090a]/90 py-3 backdrop-blur-xl'
          : 'bg-transparent py-4 sm:py-5',
      )}
    >
      <a
        href="#contenu-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-emerald-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
      >
        Aller au contenu principal
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:gap-3"
        >
          <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl border border-emerald-500/35 bg-emerald-500/15 font-display text-sm font-bold text-emerald-400 transition-transform group-hover:scale-105">
            <img src={resolvedAvatar} alt={fullName} className="h-full w-full object-cover" />
          </span>
          <span className="whitespace-nowrap font-display text-base font-semibold tracking-tight text-white sm:text-lg">
            {fullName}
          </span>
        </Link>

        {navLinks.length > 0 && (
          <nav
            className="hidden items-center gap-4 lg:flex xl:gap-7"
            aria-label="Navigation principale"
          >
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="whitespace-nowrap text-[11px] font-medium tracking-wider text-zinc-300 uppercase transition-colors hover:text-emerald-400 xl:text-xs"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        {hasHeaderActions && (
        <div className="hidden shrink-0 items-center gap-2.5 lg:flex xl:gap-3">
          {site.hasCv && resolvedCv && (
            <a
              href={resolvedCv}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'sm' }),
                'whitespace-nowrap xl:h-10 xl:px-5',
              )}
            >
              <Download className="size-3.5" />
              CV PDF
            </a>
          )}
          {site.hasContact && (
            <Link
              to="/#contact"
              className={cn(
                buttonVariants({ variant: 'default', size: 'sm' }),
                'whitespace-nowrap xl:h-10 xl:px-5',
              )}
            >
              Discuter d’un projet
            </Link>
          )}
        </div>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}
          title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
          className={cn(buttonVariants({ variant: 'outline', size: 'icon' }), 'shrink-0')}
        >
          {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>

        {hasMobileNav && (
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Menu de navigation"
            className={cn(buttonVariants({ variant: 'outline', size: 'icon' }), 'shrink-0 lg:hidden')}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        )}
      </div>

      {mobileOpen && hasMobileNav && (
        <nav
          aria-label="Navigation mobile"
          className="mt-3 max-h-[calc(100vh-4.5rem)] overflow-y-auto border-t border-white/10 bg-[#0d0f11]/98 px-4 py-5 backdrop-blur-xl sm:px-6 lg:hidden"
        >
          {navLinks.length > 0 && (
            <ul className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className="block py-2 text-sm font-medium text-zinc-200 hover:text-emerald-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {hasHeaderActions && (
            <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4">
              {site.hasCv && resolvedCv && (
                <a
                  href={resolvedCv}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: 'outline', size: 'default' })}
                >
                  <Download className="size-4" />
                  Télécharger mon CV
                </a>
              )}
              {site.hasContact && (
                <Link
                  to="/#contact"
                  onClick={() => setMobileOpen(false)}
                  className={buttonVariants({ variant: 'default', size: 'default' })}
                >
                  Me contacter
                </Link>
              )}
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
