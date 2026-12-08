import { Link, useLocation } from 'react-router-dom';
import { useSeo } from '@/hooks/useSeo';

export function NotFoundPage() {
  const location = useLocation();
  useSeo({
    title: 'Page introuvable | Rindra Léon',
    description: 'La page ou le projet demandé n’existe pas ou n’est plus publié.',
    canonicalPath: location.pathname,
    robotsIndex: false,
  });

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-6 text-center">
      <span className="font-mono text-xs font-semibold tracking-[0.22em] text-emerald-400 uppercase">
        Erreur 404
      </span>
      <h1 className="mt-4 font-display text-5xl font-bold text-white">Page introuvable</h1>
      <p className="mt-3 max-w-md text-sm text-zinc-400">
        La page ou le projet demandé n’existe pas ou n’est plus publié.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex h-11 items-center rounded-xl bg-emerald-500 px-6 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
      >
        Retour à l’accueil
      </Link>
    </div>
  );
}
