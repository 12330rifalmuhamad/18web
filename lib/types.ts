export interface GalleryImage {
  id: string;
  url: string;
  caption?: string;
  aspect?: "portrait" | "landscape" | "square";
  featuredInEditorial?: boolean;
}

export interface HeroSlide {
  id: string;
  url: string;
  title: string;
  location: string;
  category: string;
  headline?: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
}

export interface ScatterItem {
  id: string;
  url: string;
  title: string;
  caption?: string;
  category: string;
  order?: number;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  date: string;
  location: string;
  client?: string;
  featured: boolean;
  coverImage: string;
  aspectRatio: "portrait" | "landscape" | "square";
  description: string;
  story?: string;
  images: GalleryImage[];
  tags: string[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface Service {
  id: string;
  name: string;
  tagline: string;
  description: string;
  price: string;
  deliverables: string[];
  image: string;
  categoryRef: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  service: string;
  eventDate: string;
  eventLocation: string;
  budget: string;
  message: string;
  status: "new" | "contacted" | "confirmed" | "completed" | "archived";
  createdAt: string;
}

export interface WebsiteSettings {
  studioName: string;
  monogram: string;
  domain: string;
  logoUrl: string;
  tagline: string;
  subTagline: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroSlides?: HeroSlide[];
  heroAutoplayInterval?: number;
  scatterHeadline?: string;
  scatterSubtitle?: string;
  scatterItems?: ScatterItem[];
  bioShort: string;
  bioLong: string;
  philosophy: string;
  approach: string;
  founderName: string;
  founderImage: string;
  whatsappNumber: string;
  contactEmail: string;
  instagramHandle: string;
  behanceUrl: string;
  location: string;
  operatingHours: string;
  rightClickProtection: boolean;
  enableCustomCursor: boolean;
  defaultTheme: "light" | "dark";
}
