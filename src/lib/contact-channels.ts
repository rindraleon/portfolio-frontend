import type { Profile } from '@/types';

export type ContactChannel = 'email' | 'whatsapp' | 'facebook' | 'linkedin';

export interface ContactDestination {
  channel: ContactChannel;
  href: string;
  external: boolean;
}

function isHttpUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

function phoneDigits(value: string | null | undefined): string | undefined {
  const digits = value?.replace(/\D/g, '');
  return digits && digits.length >= 8 ? digits : undefined;
}

export function getContactDestinations(profile: Profile | undefined): ContactDestination[] {
  const destinations: ContactDestination[] = [];
  const email = profile?.email?.trim();
  const facebookUrl = import.meta.env.VITE_FACEBOOK_URL?.trim();
  const whatsappNumber =
    phoneDigits(import.meta.env.VITE_WHATSAPP_NUMBER) || phoneDigits(profile?.phone);

  if (email) {
    destinations.push({
      channel: 'email',
      href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`,
      external: true,
    });
  }
  if (whatsappNumber) {
    destinations.push({
      channel: 'whatsapp',
      href: `https://wa.me/${whatsappNumber}`,
      external: true,
    });
  }
  if (isHttpUrl(facebookUrl)) {
    destinations.push({
      channel: 'facebook',
      href: facebookUrl,
      external: true,
    });
  }
  if (isHttpUrl(profile?.linkedinUrl?.trim())) {
    destinations.push({
      channel: 'linkedin',
      href: profile.linkedinUrl.trim(),
      external: true,
    });
  }

  return destinations;
}
