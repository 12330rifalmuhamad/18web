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

export type InvoiceFontFamily = "sans" | "serif" | "display" | "mono";

export interface InvoiceTextStyle {
  fontFamily?: InvoiceFontFamily;
  fontSize?: number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: "left" | "center" | "right";
  color?: string;
}

export interface CanvasElement {
  id: string;
  kind: "textbox" | "stamp" | "round_stamp" | "divider" | "box";
  x: number;
  y: number;
  width: number;
  text: string;
  fontFamily?: InvoiceFontFamily;
  fontSize?: number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: "left" | "center" | "right";
  color?: string;
  bgColor?: string;
  borderColor?: string;
  rotation?: number;
}

export interface InvoiceDesignConfig {
  fontFamily?: InvoiceFontFamily;
  accentColor?: string;
  tableHeaderBg?: string;
  logoTone?: "forest" | "dark" | "hidden";
  showSignatureStamp?: boolean;
  showRoundStamp?: boolean;
  roundStampColor?: string;
  showBankOnCanvas?: boolean;
  showNotesOnCanvas?: boolean;
  companyDomain?: string;
  companyAddress?: string;
  companyPhone?: string;
  companyEmail?: string;
  signerName?: string;
  signerRole?: string;
  fieldStyles?: Record<string, InvoiceTextStyle>;
  elements?: CanvasElement[];
}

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
  design?: InvoiceDesignConfig;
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

export type SocialPostFormat = "4:5" | "1:1" | "9:16";
export type SocialPostStatus = "draft" | "ready" | "scheduled" | "published";
export type SocialTemplateType =
  | "title-olive"
  | "title-white"
  | "title-dark"
  | "photo-title-bottom"
  | "photo-title-center"
  | "collage-3x3"
  | "collage-2x3"
  | "collage-2x2"
  | "collage-1-2"
  | "collage-top-bottom2"
  | "collage-1-3"
  | "collage-filmstrip"
  | "dual-layered"
  | "split-vertical"
  | "polaroid-caption"
  | "magazine-duo"
  | "framed-single"
  | "full-bleed"
  | "blank";

export interface SocialPhotoSlot {
  id: string;
  x: number; // % of canvas width (0-100)
  y: number; // % of canvas height (0-100)
  width: number; // % of canvas width
  height: number; // % of canvas height
  url: string;
  objectPosX?: number; // 0-100 (%)
  objectPosY?: number; // 0-100 (%)
  zoom?: number; // 1.0 - 2.5
  borderRadius?: number;
  shadow?: boolean;
}

export interface SocialTextLayer {
  id: string;
  x: number; // % of canvas width
  y: number; // % of canvas height
  width: number; // % of canvas width
  text: string;
  fontFamily: "sans" | "serif" | "display" | "mono";
  fontSize: number; // logical px on 1080px-wide canvas
  lineHeight: number;
  letterSpacing: number; // em e.g. -0.04
  bold?: boolean;
  italic?: boolean;
  uppercase?: boolean;
  align?: "left" | "center" | "right";
  color: string;
  bgColor?: string;
}

export interface SocialLogoBadge {
  show: boolean;
  x: number; // % from left
  y: number; // % from top
  width: number; // % of canvas width
  tone: "white" | "olive" | "forest" | "dark";
}

export interface SocialSlide {
  id: string;
  bgColor: string;
  slots: SocialPhotoSlot[];
  texts: SocialTextLayer[];
  logo: SocialLogoBadge;
}

export interface SocialPost {
  id: string;
  title: string;
  format: SocialPostFormat;
  templateType: SocialTemplateType;
  status: SocialPostStatus;
  scheduledDate?: string;
  caption?: string;
  hashtags?: string;
  slides: SocialSlide[];
  thumbnailUrl?: string;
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
