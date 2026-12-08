import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorState, LoadingState, SectionSkeleton } from '@/components/common/LoadingState';
import { SectionHeader } from '@/components/common/MotionPrimitives';
import { ProjectCard } from '@/components/common/ProjectCard';
import ScrollableCardGrid from '@/components/common/ScrollableCardGrid';
import { AboutServicesSection } from '@/components/sections/AboutServicesSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { ExperienceEducationSection } from '@/components/sections/ExperienceEducationSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { SkillsAndTechSection } from '@/components/sections/SkillsAndTechSection';
import { useSeo } from '@/hooks/useSeo';
import { useSiteDataContext } from '@/hooks/useSiteDataContext';
import {
  buildPersonNode,
  buildProfilePageNode,
  buildWebSiteNode,
} from '@/lib/seo';

export function HomePage() {
  const site = useSiteDataContext();
  const profile = site.profile;
  const settings = site.settings;
  const siteUrl =
    settings?.siteUrl || import.meta.env.VITE_SITE_URL || 'https://rindra-leon.vercel.app';

  useSeo({
    title:
      settings?.seoTitle ||
      `${profile?.fullName || 'Portfolio'} — ${profile?.headline || 'Développeur Full-Stack'}`,
    description:
      settings?.seoDescription ||
      profile?.heroTagline ||
      'Portfolio de Rindra Léon, développeur frontend et full-stack basé à Madagascar. Applications web et mobiles modernes.',
    keywords: settings?.seoKeywords,
    canonicalPath: '/',
    siteUrl,
    ogImage: settings?.ogImageUrl,
    ogType: 'website',
    robotsIndex: settings?.robotsIndex ?? true,
    robotsFollow: settings?.robotsFollow ?? true,
    twitterHandle: settings?.twitterHandle,
    jsonLd: [
      buildPersonNode(profile, siteUrl),
      buildWebSiteNode(site.siteName, siteUrl),
      buildProfilePageNode(site.siteName, siteUrl),
    ],
  });

  if (site.isCoreLoading) return <LoadingState />;

  if (site.isError) {
    return <ErrorState onRetry={site.refetch} />;
  }

  const hasFeatured = site.featuredProjects.length > 0;
  const displayedProjects = hasFeatured
    ? site.featuredProjects
    : site.allProjects.slice(0, 6);

  return (
    <>
      {site.hasHero && (
        <HeroSection
          profile={profile}
          settings={settings}
          showProjectsCta={site.hasProjects}
          showContactCta={site.hasContact}
        />
      )}

      {site.hasProjects && (
        <section id="projets" className="border-t border-white/8 py-16 sm:py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHeader
              eyebrow={hasFeatured ? 'Sélection de réalisations' : 'Réalisations récentes'}
              title="Projets"
              accent={hasFeatured ? 'vedettes.' : 'récents.'}
              subtitle={
                hasFeatured
                  ? 'Une sélection de plateformes web, applications mobiles et dashboards métiers conçus pour durer.'
                  : 'Les dernières plateformes web, applications mobiles et dashboards métiers publiés.'
              }
              action={
                <Link
                  to="/projets"
                  className="group inline-flex h-11 items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-5 text-xs font-semibold text-emerald-300 transition-all hover:bg-emerald-500 hover:text-zinc-950"
                >
                  Tous les projets ({site.allProjects.length})
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
            />

            <ScrollableCardGrid
              ariaLabel="Projets en vedette"
              resetKey={hasFeatured ? 'featured' : 'recent'}
              toolbarStart={
                <span className="hidden sm:inline">
                  Faites glisser ou utilisez les flèches pour explorer
                </span>
              }
            >
              {displayedProjects.map((project, idx) => (
                <div key={project.id} className="w-[85vw] max-w-96 sm:w-88 lg:w-96">
                  <ProjectCard project={project} index={idx} />
                </div>
              ))}
            </ScrollableCardGrid>
          </div>
        </section>
      )}

      {site.hasSkills && (
        <SkillsAndTechSection skills={site.skills} technologies={site.technologies} />
      )}
      {!site.hasSkills && site.sectionsLoading.skills && <SectionSkeleton />}
      {site.hasParcours && (
        <ExperienceEducationSection experiences={site.experiences} education={site.education} />
      )}
      {!site.hasParcours && site.sectionsLoading.parcours && <SectionSkeleton />}
      {site.hasAPropos && <AboutServicesSection profile={profile} settings={settings} />}
      {site.hasContact && <ContactSection profile={profile} />}
    </>
  );
}
