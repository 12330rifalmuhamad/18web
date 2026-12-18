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
  status: "new" | "contacted" | "quoted" | "confirmed" | "completed" | "archived";
  notes?: string;
  estimatedValue?: number;
  followUpDate?: string;
  createdAt: string;
}

export interface InvoiceItem {
  id: string;
  title: string;
  description?: string;
  qty: number;
  unitPrice: number;
}

export type InvoiceStatus = "draft" | "sent" | "partial_paid" | "paid" | "overdue" | "cancelled";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  inquiryId?: string;
  clientName: string;
  clientEmail: string;
  clientWhatsapp: string;
  clientAddress?: string;
  serviceName: string;
  eventDate?: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  taxPercent: number;
  total: number;
  paidAmount: number;
  status: InvoiceStatus;
  paymentMethod?: string;
  notes?: string;
  createdAt: string;
}

export type JobStage = "todo" | "in_progress" | "editing" | "review" | "done";
export type JobPriority = "low" | "medium" | "high" | "urgent";
export type JobCategory = "Shooting" | "Meeting" | "Editing" | "Delivery" | "Other";

export interface JobChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface StudioJob {
  id: string;
  title: string;
  clientName: string;
  clientWhatsapp?: string;
  inquiryId?: string;
  invoiceId?: string;
  category: JobCategory;
  eventDate: string;
  startTime?: string;
  endTime?: string;
  deadline?: string;
  location?: string;
  stage: JobStage;
  priority: JobPriority;
  assignee?: string;
  deliverableUrl?: string;
  notes?: string;
  checklist: JobChecklistItem[];
  order?: number;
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
  bankName?: string;
  bankAccountNumber?: string;
  bankAccountHolder?: string;
  invoiceTerms?: string;
}
