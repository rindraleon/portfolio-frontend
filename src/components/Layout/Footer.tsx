import {
  ArrowUpRight,
  ExternalLink,
  Github,
  Globe,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Twitter,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteDataContext } from '@/hooks/useSiteDataContext';
import { normalizeMediaUrl } from '@/lib/utils';
import { FALLBACK_PROFILE_IMAGE } from '@/lib/utils';

const SOCIAL_ICONS = {
  github: Github,
  linkedin: Linkedin,
  web: Globe,
  twitter: Twitter,
} as const;

type SocialKind = keyof typeof SOCIAL_ICONS;

const LINK_CLASS =
  'text-zinc-400 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:text-white';

export function Footer() {
  const site = useSiteDataContext();
  const profile = site.profile;
  const settings = site.settings;
  const currentYear = new Date().getFullYear();
  const fullName = site.siteName;
  const subtitle = profile?.headline || settings?.siteTagline || '';
  const avatarUrl = normalizeMediaUrl(profile?.avatarUrl) || FALLBACK_PROFILE_IMAGE;
  const cvUrl = normalizeMediaUrl(profile?.cvUrl);

  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const navLinks = [
    { label: 'Accueil', to: '/' },
    ...(site.hasProjects
      ? [
          { label: 'Projets', to: '/#projets' },
          { label: 'Catalogue', to: '/projets' },
        ]
      : []),
    ...(site.hasSkills ? [{ label: 'Compétences', to: '/#competences' }] : []),
    ...(site.hasParcours ? [{ label: 'Parcours', to: '/#parcours' }] : []),
    ...(site.hasAPropos ? [{ label: 'À propos', to: '/#a-propos' }] : []),
    ...(site.hasContact ? [{ label: 'Contact', to: '/#contact' }] : []),
  ];

  const hasContactDetails = site.hasContactDetails;
  const hasFooterLinks = site.hasProjects || (site.hasCv && !!cvUrl) || site.hasContact;
  const footerText = settings?.footerText?.trim() || `© ${currentYear} ${fullName}. Tous droits réservés.`;

  return (
    <footer
      data-surface="dark"
      className="relative isolate overflow-hidden border-t border-white/[0.08] bg-[#060708] text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden px-4"
      >
        <span className="select-none whitespace-nowrap font-display text-[clamp(2.75rem,13vw,10.5rem)] leading-none font-black tracking-[-0.06em] text-white/[0.035]">
          {fullName}
        </span>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -left-24 size-72 -translate-y-1/2 rounded-full bg-emerald-400/[0.07] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -right-24 size-72 -translate-y-1/2 rounded-full bg-emerald-500/[0.07] blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-emerald-400/30 bg-emerald-500/15 transition-transform duration-200 hover:scale-[1.04]"
              aria-label={`Accueil ${fullName}`}
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={fullName}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-display text-sm font-bold text-emerald-400">
                  {initials || 'RL'}
                </span>
              )}
            </Link>

            <div className="min-w-0">
              <p className="font-display text-base leading-tight font-bold tracking-tight text-white">
                {fullName}
              </p>
              {subtitle && <p className="text-xs leading-5 text-zinc-400">{subtitle}</p>}
            </div>
          </div>

          {navLinks.length > 1 && (
            <nav aria-label="Navigation du pied de page" className="lg:pt-1.5">
              <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm lg:justify-center">
                {navLinks.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className={LINK_CLASS}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {(site.hasSocials || site.hasContact) && (
            <div className="flex flex-wrap items-center gap-2 lg:pt-0.5">
              {site.socialLinks.map((social) => {
                const IconComponent = SOCIAL_ICONS[social.kind as SocialKind] || ExternalLink;
                return (
                  <a
                    key={`${social.kind}-${social.href}`}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${social.kind} ${fullName}`}
                    className="flex size-9 items-center justify-center rounded-md border border-white/[0.08] text-zinc-300 transition-[color,border-color,background-color,transform] duration-200 hover:border-emerald-400/30 hover:bg-emerald-400/10 hover:text-emerald-300"
                  >
                    <IconComponent className="size-4" strokeWidth={1.8} />
                  </a>
                );
              })}

              {site.hasContact && (
                <Link
                  to="/#contact"
                  className="group inline-flex h-9 items-center gap-1.5 rounded-md border border-emerald-400/25 bg-emerald-400/[0.08] px-3 text-xs font-medium text-emerald-300 transition-colors duration-200 hover:border-emerald-400/40 hover:bg-emerald-400/[0.14] hover:text-emerald-200 sm:ml-1"
                >
                  Me contacter
                  <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                </Link>
              )}
            </div>
          )}
        </div>

        {hasContactDetails && (
          <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.07] pt-5 text-sm text-zinc-300">
            {profile?.location && (
              <li className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0 text-emerald-400/80" strokeWidth={1.8} />
                <span className="leading-5">{profile.location}</span>
              </li>
            )}

            {profile?.phone && (
              <li className="flex items-center gap-2">
                <Phone className="size-4 shrink-0 text-emerald-400/80" strokeWidth={1.8} />
                <a href={`tel:${profile.phone.replace(/\s+/g, '')}`} className={LINK_CLASS}>
                  {profile.phone}
                </a>
              </li>
            )}

            {profile?.email && (
              <li className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-emerald-400/80" strokeWidth={1.8} />
                <a href={`mailto:${profile.email}`} className={`${LINK_CLASS} break-all`}>
                  {profile.email}
                </a>
              </li>
            )}
          </ul>
        )}

        <div className="mt-5 flex flex-col gap-2 border-t border-white/[0.07] pt-4 text-xs text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <p>{footerText}</p>

          {hasFooterLinks && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {site.hasProjects && (
                <Link to="/projets" className={LINK_CLASS}>
                  Catalogue des projets
                </Link>
              )}
              {site.hasCv && cvUrl && (
                <>
                  {site.hasProjects && <span aria-hidden="true" className="h-1 w-1 rounded-full bg-white/20" />}
                  <a href={cvUrl} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
                    Télécharger le CV
                  </a>
                </>
              )}
              {site.hasContact && (
                <>
                  {(site.hasProjects || (site.hasCv && !!cvUrl)) && (
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-white/20" />
                  )}
                  <Link to="/#contact" className={LINK_CLASS}>
                    Contact
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
