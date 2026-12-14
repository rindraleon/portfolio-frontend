import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ApiError } from '@/api/http';
import { ErrorState, LoadingState } from '@/components/common/LoadingState';
import { ProjectCaseStudyBody } from '@/components/projects/ProjectCaseStudyBody';
import { ProjectDetailHeader } from '@/components/projects/ProjectDetailHeader';
import { buttonVariants } from '@/components/ui/button-variants';
import { useSeo } from '@/hooks/useSeo';
import { useSiteDataContext } from '@/hooks/useSiteDataContext';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { projectsService, settingsService } from '@/services';
import { buildBreadcrumbNode, buildProjectNode } from '@/lib/seo';

export function ProjectDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const location = useLocation();
  const site = useSiteDataContext();
  const settingsQuery = useQuery({ queryKey: ['settings'], queryFn: settingsService.getPublic });
  const projectQuery = useQuery({
    queryKey: ['project', slug],
    queryFn: () => projectsService.getBySlug(slug),
    enabled: Boolean(slug),
    retry: (count, error) => !(error instanceof ApiError && error.statusCode === 404) && count < 1,
  });

  const project = projectQuery.data;
  const settings = settingsQuery.data;

  useSeo({
    title: project
      ? `${project.title} | ${site.siteName}`
      : `Projet introuvable | ${site.siteName}`,
    description:
      project?.shortDescription ||
      "Ce projet n'existe pas, a été retiré ou n'est plus disponible.",
    canonicalPath: project ? `/projets/${project.slug}` : location.pathname,
    siteUrl: settings?.siteUrl,
    ogImage: project?.coverImageUrl || settings?.ogImageUrl,
    ogType: project ? 'article' : 'website',
    robotsIndex: Boolean(project) && (settings?.robotsIndex ?? true),
    robotsFollow: project ? (settings?.robotsFollow ?? true) : false,
    jsonLdId: 'project-jsonld',
    publishedTime: project?.publishedAt,
    modifiedTime: project?.updatedAt,
    jsonLd: project
      ? [
          buildProjectNode(project, settings?.siteUrl),
          buildBreadcrumbNode(
            [
              { name: 'Accueil', path: '/' },
              { name: 'Projets', path: '/projets' },
              { name: project.title, path: `/projets/${project.slug}` },
            ],
            settings?.siteUrl,
          ),
        ]
      : null,
  });

  if (projectQuery.isLoading) {
    return <LoadingState message="Chargement de l’étude de cas..." />;
  }

  if (projectQuery.isError) {
    if (projectQuery.error instanceof ApiError && projectQuery.error.statusCode === 404) {
      return <NotFoundPage />;
    }
    return <ErrorState onRetry={() => void projectQuery.refetch()} />;
  }

  if (!project) return <NotFoundPage />;

  return (
    <article className="mx-auto max-w-5xl px-4 pt-24 pb-16 sm:px-6 sm:pt-32 sm:pb-24">
      <Link
        to="/projets"
        className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 transition-colors hover:text-emerald-400 sm:mb-8"
      >
        <ArrowLeft className="size-4" />
        Retour au catalogue des projets
      </Link>

      <ProjectDetailHeader project={project} />
      <ProjectCaseStudyBody project={project} />

      {site.hasContact && (
        <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-2xl border border-white/10 bg-[#101214] p-6 sm:mt-16 sm:flex-row sm:items-center sm:gap-6 sm:p-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              Un projet similaire en tête ?
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Discutons de vos objectifs et de l’architecture la plus adaptée.
            </p>
          </div>
          <Link to="/#contact" className={buttonVariants({ variant: 'default', size: 'default' })}>
            Démarrer une conversation
          </Link>
        </div>
      )}
    </article>
  );
}
