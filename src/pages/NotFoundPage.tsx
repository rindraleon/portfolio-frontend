import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSeo } from '@/hooks/useSeo';

export function NotFoundPage() {
  const location = useLocation();
  useSeo({
    title: 'Page introuvable | Rindra LǸon',
    description: "La page demandée n'existe pas, a été déplacée ou n'est plus disponible.",
    canonicalPath: location.pathname,
    robotsIndex: false,
    robotsFollow: false,
  });

  useEffect(() => {
    const meta = document.head.querySelector<HTMLMetaElement>('meta[name="prerender-status-code"]');
    const statusMeta = meta ?? document.createElement('meta');
    statusMeta.setAttribute('name', 'prerender-status-code');
    statusMeta.setAttribute('content', '404');
    if (!meta) document.head.appendChild(statusMeta);
    return () => {
      statusMeta.remove();
    };
  }, []);

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-6 text-center">
      <span className="font-mono text-xs font-semibold tracking-[0.22em] text-emerald-400 uppercase">
        Erreur 404
      </span>
      <h1 className="mt-4 font-display text-5xl font-bold text-white">Page introuvable</h1>
      <p className="mt-3 max-w-md text-sm text-zinc-400">
        La page que vous cherchez n&apos;existe pas, a été déplacée ou n&apos;est plus disponible.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex h-11 items-center rounded-xl bg-emerald-500 px-6 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
        >
          Retour à l&apos;accueil
        </Link>
        <Link
          to="/projets"
          className="inline-flex h-11 items-center rounded-xl border border-white/15 px-6 text-xs font-semibold text-white hover:border-emerald-400/40 hover:text-emerald-300"
        >
          Voir les projets
        </Link>
      </div>
    </div>
  );
}
