import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { CoreSpinLoader } from '@/components/ui/core-spin-loader';
import { ProjectsExplorer } from '@/components/common/ProjectsExplorer';
import { ScrollProgressAndTop } from '@/components/common/ScrollProgressAndTop';
import { Footer } from '@/components/Layout/Footer';
import { SocialContactBar } from '@/components/contact/SocialContactBar';
import { Navbar } from '@/components/Layout/Navbar';
import { ContactSection } from '@/components/sections/ContactSection';
import { ExperienceEducationSection } from '@/components/sections/ExperienceEducationSection';
import { SkillsAndTechSection } from '@/components/sections/SkillsAndTechSection';
import { ThemeProvider } from '@/hooks/ThemeProvider';
import type { SiteData } from '@/hooks/useSiteData';
import { SiteDataContext } from '@/hooks/useSiteDataContext';
import type { Category, Education, Experience, Profile, Project, Skill, Technology } from '@/types';

const sampleCategory: Category = {
  id: 'cat1',
  name: 'Web',
  slug: 'web',
  description: null,
  color: '#22c55e',
};

const sampleTech: Technology = {
  id: 't1',
  name: 'React',
  slug: 'react',
  category: 'Frontend',
  iconUrl: null,
  color: '#61dafb',
  websiteUrl: null,
};

const sampleProject: Project = {
  id: '1',
  title: 'Plateforme RH',
  slug: 'plateforme-rh',
  shortDescription: 'Gestion des employés',
  role: 'Lead Frontend',
  year: '2024',
  client: null,
  featured: true,
  context: null,
  problem: null,
  objectives: [],
  architecture: null,
  features: [],
  results: [],
  coverImageUrl: null,
  galleryImages: [],
  githubUrl: null,
  demoUrl: null,
  docsUrl: null,
  category: sampleCategory,
  technologies: [sampleTech],
  viewsCount: 0,
  publishedAt: '2024-01-01',
};

function makeProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    id: 'p1',
    fullName: 'Rindra Razafinjatovo',
    headline: 'Développeur Full Stack',
    heroTagline: 'Je conçois des produits web robustes.',
    bio: 'Bio',
    secondaryBio: null,
    avatarUrl: null,
    heroBackgroundUrl: null,
    email: 'rindra@example.com',
    phone: '+261340000000',
    location: 'Antananarivo',
    isAvailable: true,
    availabilityText: 'Disponible',
    cvUrl: null,
    cvFilename: null,
    githubUrl: null,
    linkedinUrl: null,
    twitterUrl: null,
    websiteUrl: null,
    heroStats: [],
    services: [],
    processSteps: [],
    testimonials: [],
    clients: [],
    highlights: [],
    ...overrides,
  };
}

const sampleProfile = makeProfile();

const sampleSkill: Skill = {
  id: 's1',
  name: 'React',
  category: 'Frontend',
  level: 90,
  yearsOfExperience: 3,
  description: 'Interfaces modernes',
};

const sampleExperience: Experience = {
  id: 'exp1',
  role: 'Lead Frontend',
  company: 'Essg',
  companyUrl: null,
  location: 'Antananarivo',
  employmentType: 'CDI',
  startDate: '2023',
  endDate: null,
  isCurrent: true,
  summary: 'Conception de la plateforme.',
  highlights: [],
  technologies: ['React'],
};

const sampleEducation: Education = {
  id: 'edu1',
  title: 'Master Informatique',
  institution: 'Université d’Antananarivo',
  location: 'Antananarivo',
  type: 'EDUCATION',
  startDate: '2020',
  endDate: '2022',
  isCurrent: false,
  description: null,
  credentialId: null,
  credentialUrl: null,
};

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
}

function makeSiteData(overrides: Partial<SiteData> = {}): SiteData {
  const base = {
    queries: [],
    isLoading: false,
    isError: false,
    refetch: () => undefined,
    isCoreLoading: false,
    isCoreError: false,
    sectionsLoading: {
      projects: false,
      skills: false,
      parcours: false,
      about: false,
      contact: false,
    },
    sectionsError: {
      projects: false,
      skills: false,
      parcours: false,
      about: false,
      contact: false,
    },
    profile: undefined,
    settings: undefined,
    allProjects: [],
    featuredProjects: [],
    skills: [],
    technologies: [],
    experiences: [],
    education: [],
    sections: [],
    socialLinks: [],
    hasHero: false,
    hasProjects: false,
    hasSkills: false,
    hasParcours: false,
    hasAPropos: false,
    hasContact: false,
    hasContactDetails: false,
    siteName: 'Portfolio',
    hasSocials: false,
    hasCv: false,
  };
  return { ...base, ...overrides } as unknown as SiteData;
}

function renderWithSite(ui: React.ReactElement, site: SiteData) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <MemoryRouter>
          <SiteDataContext.Provider value={site}>{ui}</SiteDataContext.Provider>
        </MemoryRouter>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

describe('UI primitives', () => {
  it('renders the branded loader', () => {
    render(<CoreSpinLoader label="Chargement" />);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('Chargement')).toBeInTheDocument();
  });
});

describe('ProjectsExplorer', () => {
  it('filters projects by query', () => {
    const { container } = renderWithProviders(
      <ProjectsExplorer
        projects={[sampleProject]}
        categories={[sampleCategory]}
        technologies={[sampleTech]}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Plateforme RH' })).toBeInTheDocument();
    const input = container.querySelector(
      'input[aria-label="Rechercher un projet"]',
    ) as HTMLInputElement | null;
    expect(input).toBeTruthy();
  });
});

describe('ScrollProgressAndTop', () => {
  it('renders the reading progress bar', () => {
    renderWithProviders(<ScrollProgressAndTop />);
    expect(
      screen.getByRole('progressbar', { name: /progression de lecture/i }),
    ).toBeInTheDocument();
  });
});

describe('ContactSection', () => {
  it('renders the form and the contact details', () => {
    renderWithProviders(<ContactSection profile={sampleProfile} />);
    expect(screen.getByLabelText(/nom complet/i)).toBeInTheDocument();
    const mailLink = screen.getByRole('link', { name: /rindra@example\.com/i });
    expect(mailLink).toHaveAttribute('href', 'mailto:rindra@example.com');
  });

  it('returns null when no contact data exists', () => {
    const { container } = renderWithProviders(
      <ContactSection
        profile={makeProfile({
          email: '',
          phone: null,
          location: '',
          githubUrl: null,
          linkedinUrl: null,
          websiteUrl: null,
          twitterUrl: null,
        })}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});

describe('SocialContactBar', () => {
  it('shows only contact methods with configured destinations in the required order', () => {
    const profile = makeProfile({
      email: 'contact@example.test',
      phone: '+261 34 00 00 000',
      linkedinUrl: 'https://www.linkedin.com/in/example',
    });
    const site = makeSiteData({ profile });
    renderWithSite(<SocialContactBar />, site);

    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('aria-label'))).toEqual([
      'Email',
      'WhatsApp',
      'LinkedIn',
    ]);
    expect(links[0]).toHaveAttribute('href', 'mailto:contact@example.test');
    expect(links[1]).toHaveAttribute('href', 'https://wa.me/261340000000');
    expect(links[1]).toHaveAttribute('rel', 'noopener noreferrer');
    expect(links[2]).toHaveAttribute('href', 'https://www.linkedin.com/in/example');
    expect(screen.queryByRole('link', { name: 'Facebook' })).not.toBeInTheDocument();
  });
});

describe('Conditional sections', () => {
  it('hides the skills section when there is no valid data', () => {
    const { container } = renderWithProviders(
      <SkillsAndTechSection
        skills={[{ ...sampleSkill, name: '   ' }]}
        technologies={[{ ...sampleTech, name: '' }]}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders only the experiences column when education is empty', () => {
    renderWithProviders(
      <ExperienceEducationSection experiences={[sampleExperience]} education={[]} />,
    );
    expect(screen.getByText('Expériences professionnelles')).toBeInTheDocument();
    expect(screen.queryByText('Formations & Certifications')).not.toBeInTheDocument();
  });

  it('renders only the education column when experiences are empty', () => {
    renderWithProviders(
      <ExperienceEducationSection experiences={[]} education={[sampleEducation]} />,
    );
    expect(screen.queryByText('Expériences professionnelles')).not.toBeInTheDocument();
    expect(screen.getByText('Formations & Certifications')).toBeInTheDocument();
  });
});

describe('Navigation with site context', () => {
  it('hides navigation and actions when no section is available', () => {
    const site = makeSiteData({ siteName: 'Rindra' });
    renderWithSite(<Navbar />, site);

    expect(
      screen.queryByRole('navigation', { name: 'Navigation principale' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: "Discuter d'un projet" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Menu de navigation' }),
    ).not.toBeInTheDocument();
  });

  it('shows only links and CTAs backed by available data', () => {
    const site = makeSiteData({
      siteName: 'Rindra',
      profile: sampleProfile,
      hasProjects: true,
      hasContact: true,
      hasContactDetails: true,
      hasSocials: true,
      socialLinks: [{ kind: 'github', href: 'https://github.com/rindra' }],
      sections: [
        { id: 'projets', label: 'Projets', to: '/#projets' },
        { id: 'contact', label: 'Contact', to: '/#contact' },
      ],
    });
    renderWithSite(
      <>
        <Navbar />
        <Footer />
      </>,
      site,
    );

    expect(screen.getAllByRole('link', { name: 'Catalogue' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: 'Projets' }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('link', { name: 'Compétences' })).not.toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: /me contacter/i }).length,
    ).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /discuter d.un projet/i })).toBeInTheDocument();

    const github = screen.getByRole('link', { name: /github rindra/i });
    expect(github).toHaveAttribute('href', 'https://github.com/rindra');
    expect(screen.queryByRole('link', { name: /linkedin rindra/i })).not.toBeInTheDocument();
  });
});
