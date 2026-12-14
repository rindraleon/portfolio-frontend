import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { Layout } from '@/components/Layout/Layout';
import { useTheme } from '@/hooks/theme';
import { useSiteData } from '@/hooks/useSiteData';
import { SiteDataContext } from '@/hooks/useSiteDataContext';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import { ProjectsPage } from '@/pages/ProjectsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function RedirectWithStatus({ to, status }: Readonly<{ to: string; status: '301' | '302' }>) {
  const location = useLocation();
  return <Navigate to={to} replace state={{ from: location.pathname, redirectStatus: status }} />;
}

function AppShell() {
  const site = useSiteData();

  return (
    <SiteDataContext.Provider value={site}>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projets" element={<ProjectsPage />} />
          <Route path="/projets/" element={<RedirectWithStatus to="/projets" status="301" />} />
          <Route path="/projets/:slug" element={<ProjectDetailPage />} />
          <Route path="/projets/:slug/" element={<ProjectSlugRedirect />} />
          <Route path="/index.html" element={<RedirectWithStatus to="/" status="301" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </SiteDataContext.Provider>
  );
}

function ProjectSlugRedirect() {
  const location = useLocation();
  const to = location.pathname.replace(/\/+$/, '') || '/projets';
  return <Navigate to={to} replace state={{ from: location.pathname, redirectStatus: '301' }} />;
}

export default function App() {
  const { theme } = useTheme();

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
        <Toaster
          theme={theme}
          richColors
          position="bottom-right"
          toastOptions={{
            style: {
              background: theme === 'dark' ? '#111315' : '#ffffff',
              border:
                theme === 'dark'
                  ? '1px solid rgba(74, 222, 128, 0.25)'
                  : '1px solid rgba(5, 150, 105, 0.25)',
              color: theme === 'dark' ? '#eceae6' : '#0b1210',
            },
          }}
        />
      </MotionConfig>
    </QueryClientProvider>
  );
}
