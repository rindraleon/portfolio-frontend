export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string;
}

export interface Technology {
  id: string;
  name: string;
  slug: string;
  category: string;
  iconUrl: string | null;
  color: string;
  websiteUrl: string | null;
}

export interface ProjectGalleryImage {
  url: string;
  caption?: string;
  alt?: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  role: string;
  year: string;
  client: string | null;
  featured: boolean;
  context: string | null;
  problem: string | null;
  objectives: string[];
  architecture: string | null;
  features: string[];
  results: string[];
  coverImageUrl: string | null;
  galleryImages: ProjectGalleryImage[];
  githubUrl: string | null;
  demoUrl: string | null;
  docsUrl: string | null;
  category: Category | null;
  technologies: Technology[];
  viewsCount: number;
  publishedAt: string | null;
  updatedAt?: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  level: number;
  yearsOfExperience: number;
  description: string | null;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  companyUrl: string | null;
  location: string;
  employmentType: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  summary: string;
  highlights: string[];
  technologies: string[];
}

export interface Education {
  id: string;
  title: string;
  institution: string;
  location: string | null;
  type: 'EDUCATION' | 'CERTIFICATION';
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string | null;
  credentialId: string | null;
  credentialUrl: string | null;
}

export interface Profile {
  id: string;
  fullName: string;
  headline: string;
  heroTagline: string;
  bio: string;
  secondaryBio: string | null;
  avatarUrl: string | null;
  heroBackgroundUrl: string | null;
  email: string;
  phone: string | null;
  location: string;
  isAvailable: boolean;
  availabilityText: string;
  cvUrl: string | null;
  cvFilename: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  twitterUrl: string | null;
  websiteUrl: string | null;
  heroStats: { value: string; label: string }[];
  services: { num: string; name: string; description: string }[];
  processSteps: { num: string; title: string; description: string }[];
  testimonials: { quote: string; author: string; role: string; avatarUrl?: string }[];
  clients: string[];
  highlights: { title: string; category: string }[];
}

export interface SiteSettings {
  siteName: string;
  siteTagline: string;
  siteUrl: string;
  accentColor: string;
  maintenanceMode: boolean;
  showTestimonials: boolean;
  showProcess: boolean;
  showServices: boolean;
  showAvailability: boolean;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  ogImageUrl: string | null;
  canonicalUrl: string | null;
  robotsIndex: boolean;
  robotsFollow: boolean;
  twitterHandle: string | null;
  footerText: string | null;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject?: string;
  message: string;
  website?: string;
}

export interface ApiEnvelope<T> {
  statusCode: number;
  message: string;
  data: T;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
