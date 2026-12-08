import { Facebook, Linkedin, Mail } from 'lucide-react';
import { useSiteDataContext } from '@/hooks/useSiteDataContext';
import { getContactDestinations, type ContactChannel } from '@/lib/contact-channels';

const LABELS: Record<ContactChannel, string> = {
  email: 'Email',
  whatsapp: 'WhatsApp',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
};

const COLORS: Record<ContactChannel, string> = {
  email: 'text-zinc-100',
  whatsapp: 'text-[#25d366]',
  facebook: 'text-[#1877f2]',
  linkedin: 'text-[#0a66c2]',
};

function ChannelIcon({ channel }: Readonly<{ channel: ContactChannel }>) {
  if (channel === 'email') return <Mail aria-hidden="true" className="size-5" strokeWidth={2} />;
  if (channel === 'facebook') {
    return <Facebook aria-hidden="true" className="size-5" fill="currentColor" strokeWidth={1.5} />;
  }
  if (channel === 'linkedin') {
    return <Linkedin aria-hidden="true" className="size-5" fill="currentColor" strokeWidth={1.5} />;
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="currentColor">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.55 14.9L2.2 22l5.22-1.37A9.95 9.95 0 1 0 12.04 2Zm0 18.1a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.1.81.83-3.02-.2-.31A8.14 8.14 0 1 1 12.04 20.1Zm4.47-6.1c-.25-.13-1.47-.73-1.7-.81-.22-.08-.39-.13-.55.13-.17.25-.64.81-.78.98-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.02-1.24-.75-.67-1.25-1.49-1.4-1.74-.14-.25-.02-.39.11-.52.12-.12.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.07-.12-.56-1.35-.77-1.85-.2-.48-.4-.41-.55-.42h-.47c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.09s.9 2.42 1.03 2.59c.12.17 1.77 2.7 4.29 3.78.6.26 1.07.41 1.44.52.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.67-1.19.21-.58.21-1.08.15-1.18-.06-.1-.23-.16-.48-.29Z" />
    </svg>
  );
}

export function SocialContactBar() {
  const { profile } = useSiteDataContext();
  const destinations = getContactDestinations(profile);

  if (destinations.length === 0) return null;

  return (
    <nav
      aria-label="Contacts rapides"
      className="fixed top-1/2 right-3 z-50 flex -translate-y-1/2 flex-col gap-2 rounded-full border border-white/10 bg-black/45 p-1.5 shadow-lg shadow-black/20 backdrop-blur-md sm:right-4 sm:gap-2.5 sm:p-2"
    >
      {destinations.map(({ channel, href, external }) => (
        <a
          key={channel}
          href={href}
          aria-label={LABELS[channel]}
          title={LABELS[channel]}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          className={`group relative flex size-11 items-center justify-center rounded-full border border-white/10 bg-white/5 transition duration-200 hover:-translate-x-0.5 hover:scale-105 hover:border-white/25 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 motion-reduce:transform-none sm:size-12 ${COLORS[channel]}`}
        >
          <ChannelIcon channel={channel} />
          <span
            role="tooltip"
            className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-md border border-white/10 bg-zinc-950 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            {LABELS[channel]}
          </span>
        </a>
      ))}
    </nav>
  );
}

export default SocialContactBar;
