import { MetalSignetCta, type MetalSignetAction } from '@/components/ui/metal-signet-cta';
import { hasItems, hasText } from '@/lib/content';
import { normalizeMediaUrl } from '@/lib/utils';
import { FALLBACK_PROFILE_IMAGE } from '@/lib/utils';
import type { Profile, SiteSettings } from '@/types';

export function HeroSection({
  profile,
  settings,
  showProjectsCta = false,
  showContactCta = false,
}: Readonly<{
  profile: Profile | null | undefined;
  settings: SiteSettings | null | undefined;
  showProjectsCta?: boolean;
  showContactCta?: boolean;
}>) {
  if (!profile || !hasText(profile.fullName)) return null;

  const bgUrl = normalizeMediaUrl(profile.heroBackgroundUrl);
  const avatarUrl = normalizeMediaUrl(profile.avatarUrl) || FALLBACK_PROFILE_IMAGE;
  const cvUrl = normalizeMediaUrl(profile.cvUrl);
  const showAvailability = (settings?.showAvailability ?? true) && profile.isAvailable && hasText(profile.availabilityText);

  const initials = profile.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const actions: MetalSignetAction[] = [];
  if (showProjectsCta) {
    actions.push({ label: 'Voir mes projets', to: '/#projets', variant: 'primary', icon: 'arrow' });
  }
  if (showContactCta) {
    actions.push({ label: 'Me contacter', to: '/#contact', variant: 'secondary', icon: 'sparkles' });
  }
  if (hasText(cvUrl)) {
    actions.push({ label: 'Télécharger CV', href: cvUrl, variant: 'outline', icon: 'download' });
  }

  return (
    <MetalSignetCta
      eyebrow={hasText(profile.headline) ? profile.headline : undefined}
      availabilityText={showAvailability ? profile.availabilityText : undefined}
      showAvailability={showAvailability}
      // titlePrefix="Bonjour, je suis"
      // titleAccent={profile.fullName}
      titlePrefix="Je transforme vos idées en"
      titleAccent="solutions numériques."
      description={hasText(profile.heroTagline) ? profile.heroTagline : ''}
      avatarUrl={avatarUrl || undefined}
      avatarAlt={profile.fullName}
      initials={initials || 'RL'}
      actions={actions}
      stats={hasItems(profile.heroStats) ? profile.heroStats : []}
      clients={hasItems(profile.clients) ? profile.clients : []}
      heroBackgroundUrl={bgUrl || undefined}
    />
  );
}
