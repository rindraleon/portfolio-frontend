import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { ScrollProgressAndTop } from '@/components/common/ScrollProgressAndTop';
import { SocialContactBar } from '@/components/contact/SocialContactBar';
import { Footer } from '@/components/Layout/Footer';
import { Navbar } from '@/components/Layout/Navbar';

export function Layout({ children }: Readonly<{ children: ReactNode }>) {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [location.pathname, location.hash]);

  return (
    <div className="site-background flex min-h-screen flex-col text-[#eceae6]">
      <ScrollProgressAndTop />
      <SocialContactBar />
      <Navbar />
      <main id="contenu-principal" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
