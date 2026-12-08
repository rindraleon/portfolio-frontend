import { Quote } from 'lucide-react';
import { Reveal, SectionHeader } from '@/components/common/MotionPrimitives';
import { hasText } from '@/lib/content';
import { normalizeMediaUrl } from '@/lib/utils';
import { FALLBACK_PROFILE_IMAGE } from '@/lib/utils';
import type { Profile, SiteSettings } from '@/types';

export function AboutServicesSection({
  profile,
  settings,
}: Readonly<{
  profile: Profile | null | undefined;
  settings: SiteSettings | null | undefined;
}>) {
  if (!profile) return null;

  const avatar = normalizeMediaUrl(profile.avatarUrl) || FALLBACK_PROFILE_IMAGE;
  const displayName = profile.fullName?.trim() || 'Profil';
  const hasBio = Boolean(
    profile.bio?.trim() ||
      profile.secondaryBio?.trim() ||
      (profile.highlights && profile.highlights.length > 0),
  );
  const showServices = (settings?.showServices ?? true) && Boolean(profile.services?.length);
  const showProcess = (settings?.showProcess ?? true) && Boolean(profile.processSteps?.length);
  const showTestimonials = (settings?.showTestimonials ?? true) && Boolean(profile.testimonials?.length);

  if (!hasBio && !showServices && !showProcess && !showTestimonials) {
    return null;
  }

  return (
    <>
      {hasBio && (
      <section id="a-propos" className="border-t border-white/8 py-16 sm:py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-5">
              <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#121518] p-3">
                <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-zinc-900">
                  {avatar ? (
                    <img
                      src={avatar}
                      alt={`Portrait de ${displayName}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center font-display text-6xl font-bold text-emerald-400/40">
                      {displayName.slice(0, 2)}
                    </div>
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-white/[0.03] px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{displayName}</p>
                    {profile.location?.trim() && (
                      <p className="font-mono text-[11px] text-emerald-400">{profile.location}</p>
                    )}
                  </div>
                  <span className="size-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_#4ade80]" />
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-7">
              <div className="mb-4 flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-400" aria-hidden="true" />
                <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-emerald-400 uppercase">
                  À propos
                </span>
              </div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Concevoir des produits{' '}
                <span className="italic text-gradient-emerald">durables et précis.</span>
              </h2>
              {profile.bio?.trim() && (
                <p className="mt-6 text-base leading-relaxed text-zinc-300 sm:text-lg">
                  {profile.bio}
                </p>
              )}
              {profile.secondaryBio?.trim() && (
                <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
                  {profile.secondaryBio}
                </p>
              )}

              {profile.highlights && profile.highlights.length > 0 && (
                <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {profile.highlights.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                    >
                      <p className="font-mono text-[10px] tracking-[0.16em] text-emerald-400 uppercase">
                        {item.category}
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-white">{item.title}</p>
                    </div>
                  ))}
                </div>
              )}
            </Reveal>
          </div>
        </div>
      </section>
      )}

      {showServices && (
        <section className="border-t border-white/8 bg-[#0b0d0f]/70 py-16 sm:py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHeader
              eyebrow="Ce que je propose"
              title="Expertises &"
              accent="Services."
              subtitle="De la conception à la mise en production : un accompagnement complet, orienté qualité et performance."
            />
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {(profile.services ?? []).map((service, idx) => (
                <Reveal key={service.num} delay={idx * 0.07}>
                  <div className="card-surface group h-full rounded-2xl p-6 transition-transform hover:-translate-y-1">
                    <p className="mb-4 font-mono text-xs font-semibold text-emerald-400">
                      {service.num}
                    </p>
                    <h3 className="mb-2 font-display text-lg font-bold text-white">
                      {service.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-zinc-400">{service.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {showProcess && (
        <section className="border-t border-white/8 py-16 sm:py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHeader
              eyebrow="Méthodologie"
              title="Un processus"
              accent="clair et fiable."
              subtitle="Une approche structurée pour livrer des projets de qualité, dans les délais et sans surprise."
            />
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {(profile.processSteps ?? []).map((step, idx) => (
                <Reveal key={step.num} delay={idx * 0.08}>
                  <div className="relative h-full rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                    <span className="font-display text-5xl font-bold text-white/5">
                      {step.num}
                    </span>
                    <h3 className="mt-2 font-display text-xl font-bold text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {step.description}
                    </p>
                    {idx < (profile.processSteps?.length ?? 0) - 1 && (
                      <div className="absolute top-1/2 -right-3 hidden h-px w-6 bg-emerald-500/40 lg:block" />
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {showTestimonials && (
        <section className="border-t border-white/8 bg-[#0b0d0f]/70 py-16 sm:py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHeader
              eyebrow="Témoignages"
              title="La confiance en"
              accent="mots."
            />
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">
              {(profile.testimonials ?? []).filter((t) => hasText(t.quote) && hasText(t.author)).map((t, idx) => (
                <Reveal key={`${t.author}-${idx}`} delay={idx * 0.08}>
                  <figure className="card-surface h-full rounded-2xl p-7">
                    <Quote className="mb-4 size-7 text-emerald-400/50" aria-hidden="true" />
                    <blockquote className="text-sm leading-relaxed text-zinc-200 sm:text-base">
                      “{t.quote}”
                    </blockquote>
                    <figcaption className="mt-6 flex items-center gap-3">
                      {t.avatarUrl ? (
                        <img
                          src={t.avatarUrl}
                          alt={t.author}
                          loading="lazy"
                          className="size-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="grid size-10 place-items-center rounded-full bg-emerald-500/15 font-display text-sm font-bold text-emerald-400">
                          {t.author.charAt(0)}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold text-white">{t.author}</p>
                        {t.role && <p className="font-mono text-[11px] text-zinc-400">{t.role}</p>}
                      </div>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

