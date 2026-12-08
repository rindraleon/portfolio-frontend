import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorState, LoadingState } from '@/components/common/LoadingState';
import { ProjectsExplorer } from '@/components/common/ProjectsExplorer';
import { useSeo } from '@/hooks/useSeo';
import {
  categoriesService,
  projectsService,
  settingsService,
  technologiesService,
} from '@/services';
import { hasItems, hasText } from '@/lib/content';
import { buildBreadcrumbNode, buildProjectsCollectionNode } from '@/lib/seo';

export function ProjectsPage() {
  const settingsQuery = useQuery({ queryKey: ['settings'], queryFn: settingsService.getPublic });
  const projectsQuery = useQuery({
    queryKey: ['projects', 'catalog'],
    queryFn: () => projectsService.list({ limit: 100 }),
  });
  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesService.list,
  });
  const technologiesQuery = useQuery({
    queryKey: ['technologies'],
    queryFn: technologiesService.list,
  });

  const settings = settingsQuery.data;
  const projects = Array.isArray(projectsQuery.data)
    ? projectsQuery.data.filter((project) => hasText(project.title) && hasText(project.slug))
    : [];
  const categories = Array.isArray(categoriesQuery.data)
    ? categoriesQuery.data.filter((category) => hasText(category.name))
    : [];
  const technologies = Array.isArray(technologiesQuery.data)
    ? technologiesQuery.data.filter((technology) => hasText(technology.name))
    : [];
  const hasProjects = hasItems(projects);
  const siteName = hasText(settings?.siteName) ? settings.siteName : 'Portfolio';

  useSeo({
    title: `Tous les projets | ${siteName}`,
    description: hasProjects
      ? 'Catalogue complet des réalisations web, mobile, full-stack et architecture logicielle.'
      : 'Aucun projet n’est publié pour le moment dans le catalogue de Rindra Léon.',
    canonicalPath: '/projets',
    siteUrl: settings?.siteUrl,
    ogImage: settings?.ogImageUrl,
    robotsIndex: hasProjects ? (settings?.robotsIndex ?? true) : false,
    robotsFollow: settings?.robotsFollow ?? true,
    siteName,
    jsonLd: [
      buildProjectsCollectionNode({
        projects,
        siteName,
        siteUrl: settings?.siteUrl,
      }),
      buildBreadcrumbNode(
        [
          { name: 'Accueil', path: '/' },
          { name: 'Projets', path: '/projets' },
        ],
        settings?.siteUrl,
      ),
    ],
  });

  if (projectsQuery.isLoading) {
    return <LoadingState message="Chargement du catalogue des projets..." />;
  }

  if (projectsQuery.isError) {
    return <ErrorState onRetry={() => void projectsQuery.refetch()} />;
  }

  if (!hasProjects) {
    return (
      <div className="mx-auto max-w-7xl px-4 pt-24 pb-16 sm:px-6 sm:pt-32 sm:pb-24">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 transition-colors hover:text-emerald-400"
        >
          <ArrowLeft className="size-4" />
          Retour à l’accueil
        </Link>
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-16 text-center">
          <h1 className="font-display text-xl font-semibold text-white">
            Aucun projet publié pour le moment.
          </h1>
          <p className="mt-2 text-sm text-zinc-400">Les réalisations apparaîtront ici dès qu’elles seront disponibles.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 pb-16 sm:px-6 sm:pt-32 sm:pb-24">
      <Link
        to="/"
        className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 transition-colors hover:text-emerald-400"
      >
        <ArrowLeft className="size-4" />
        Retour à l’accueil
      </Link>

      <div className="mb-12 max-w-3xl">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-px w-8 bg-emerald-400" aria-hidden="true" />
          <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-emerald-400 uppercase">
            Catalogue complet
          </span>
        </div>
        <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
          Toutes mes <span className="italic text-gradient-emerald">réalisations.</span>
        </h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-400 sm:text-lg">
          Filtrez par catégorie, par technologie ou par mot-clé pour explorer chaque projet en
          détail : contexte, architecture, fonctionnalités et résultats.
        </p>
      </div>

      <ProjectsExplorer
        projects={projects}
        categories={hasItems(categories) ? categories : []}
        technologies={hasItems(technologies) ? technologies : []}
        showSearch
      />
    </div>
  );
}
