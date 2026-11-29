import fs from "fs";
import path from "path";
import { Project, Category, Service, Inquiry, WebsiteSettings, HeroSlide, ScatterItem } from "./types";
import prisma from "./prisma";

const DATA_FILE = path.join(process.cwd(), "data", "db.json");

interface DatabaseSchema {
  projects: Project[];
  categories: Category[];
  services: Service[];
  inquiries: Inquiry[];
  settings: WebsiteSettings;
}

const defaultCategories: Category[] = [
  { id: "cat-1", name: "Wedding", slug: "wedding", description: "Timeless matrimonial celebrations & sacred unions" },
  { id: "cat-2", name: "Prewedding", slug: "prewedding", description: "Intimate love stories told through cinematic frames" },
  { id: "cat-3", name: "Portrait", slug: "portrait", description: "Character study, fine-art & soul-revealing portraiture" },
  { id: "cat-4", name: "Graduation", slug: "graduation", description: "Academic milestones celebrated with editorial flair" },
  { id: "cat-5", name: "Event Documentation", slug: "event-documentation", description: "Dynamic cultural & corporate gatherings captured candidly" },
  { id: "cat-6", name: "Commercial", slug: "commercial", description: "High-impact brand narratives & campaign visuals" },
  { id: "cat-7", name: "Fashion", slug: "fashion", description: "Contemporary luxury, lookbooks & haute couture" },
  { id: "cat-8", name: "Product Photography", slug: "product-photography", description: "Minimalist tactile aesthetics for premium objects" },
  { id: "cat-9", name: "Street Photography", slug: "street-photography", description: "Unscripted human poetry in raw urban environments" },
  { id: "cat-10", name: "Travel & Lifestyle", slug: "travel-lifestyle", description: "Wanderlust moments and architectural serenity" },
];

const defaultServices: Service[] = [
  {
    id: "srv-1",
    name: "Wedding Photography",
    tagline: "Sacred moments, eternal romance",
    description: "Complete full-day matrimonial documentation preserving authentic tears, laughter, and timeless grandeur with a cinematic editorial approach.",
    price: "From Rp 4.500.000",
    deliverables: ["Full day coverage (up to 10 hrs)", "Two master photographers", "400+ hand-color graded hi-res photos", "Hardcover 30x30cm fine-art album", "Private client online gallery"],
    image: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254629/18web/wedding-whispers-cover.jpg",
    categoryRef: "wedding",
  },
  {
    id: "srv-2",
    name: "Prewedding Session",
    tagline: "Intimate cinematic love stories",
    description: "Curated destination or studio love sessions designed around your unique personal style, wardrobe direction, and natural intimacy.",
    price: "From Rp 2.500.000",
    deliverables: ["4-6 hours session", "2-3 location changes", "60 curated & retouched editorial images", "1 framed 20x30 fine art print", "Digital showcase gallery"],
    image: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254635/18web/prewedding-nisa-fathir-intimate.jpg",
    categoryRef: "prewedding",
  },
  {
    id: "srv-3",
    name: "Graduation Photography",
    tagline: "Honoring academic excellence",
    description: "Refined campus and studio sessions commemorating educational milestones (UNSIKA, Tazakka, and universities) with prestige and warmth.",
    price: "From Rp 750.000",
    deliverables: ["2 hours private or group session", "Campus & architectural backdrops", "35 retouched high-resolution deliverables", "Individual & family heirloom portraits"],
    image: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254633/18web/graduation-cohort-celebration.jpg",
    categoryRef: "graduation",
  },
  {
    id: "srv-4",
    name: "Event Documentation",
    tagline: "Dynamic atmosphere & unscripted emotion",
    description: "Discreet yet comprehensive coverage of Galas, School Celebrations, Conferences, Milestone Anniversaries, and Cultural gatherings.",
    price: "From Rp 1.800.000",
    deliverables: ["Comprehensive multi-hour event coverage", "Express 24h highlight delivery for press/social", "High-res print & web optimized archives"],
    image: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254636/18web/event-navahamsa-grand-stage.jpg",
    categoryRef: "event-documentation",
  },
  {
    id: "srv-5",
    name: "Portrait Photography",
    tagline: "Soulful, honest, striking character studies",
    description: "Bespoke studio and on-location portraits for artists, executives, creators, and individuals seeking magazine-grade representation.",
    price: "From Rp 950.000",
    deliverables: ["90-minute session with creative lighting", "Multiple outfit & mood changes", "15 signature master retouched portraits", "Full commercial usage rights"],
    image: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254637/18web/portrait-raw-gaze-study.jpg",
    categoryRef: "portrait",
  },
  {
    id: "srv-6",
    name: "Commercial & Editorial",
    tagline: "Campaign visuals that define brand identity",
    description: "High-concept creative direction, lookbooks, fashion campaigns, and corporate narratives engineered for maximum visual resonance.",
    price: "From Rp 3.500.000",
    deliverables: ["Pre-production moodboarding & casting", "Full studio or location team", "High-res commercial deliverables with raw assets", "Global advertising license"],
    image: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254639/18web/fashion-nocturne-silhouette.jpg",
    categoryRef: "commercial",
  },
  {
    id: "srv-7",
    name: "Product Photography",
    tagline: "Tactile elegance and sculptural light",
    description: "Minimalist, luxury still-life photography for perfume, jewelry, footwear, and designer objects with exquisite textural fidelity.",
    price: "From Rp 1.200.000",
    deliverables: ["Macro & atmospheric styling", "Prop curation and custom set design", "E-commerce clean cutouts & lifestyle banners", "Color-calibrated precision"],
    image: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254640/18web/product-essence-botanique.jpg",
    categoryRef: "product-photography",
  },
];

const defaultProjects: Project[] = [
  {
    id: "proj-1",
    slug: "whispers-of-eternity",
    title: "Whispers of Eternity",
    subtitle: "An intimate cliffside matrimonial ceremony",
    category: "Wedding",
    date: "October 2024",
    location: "Uluwatu, Bali",
    client: "Elena & Marcus",
    featured: true,
    aspectRatio: "portrait",
    coverImage: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254629/18web/wedding-whispers-cover.jpg",
    description: "Bathed in the golden dusk of the Indian Ocean, Elena and Marcus pledged their lives in an intimate ceremony with only twenty close guests. Our approach embraced natural ocean breeze, filmic warmth, and quiet unposed gestures.",
    story: "Every photograph was captured with prime lenses wide open, honoring the raw poetry of vows spoken against crashing waves and twilight hues.",
    images: [
      { id: "img-1-1", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254629/18web/wedding-whispers-cover.jpg", caption: "The vow exchange in golden sea mist", aspect: "portrait", featuredInEditorial: true },
      { id: "img-1-2", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254630/18web/wedding-veil-breeze.jpg", caption: "Handcrafted lace veil catching the ocean breeze", aspect: "landscape" },
      { id: "img-1-3", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254631/18web/wedding-solitude-reflection.jpg", caption: "Quiet reflection before the procession", aspect: "portrait", featuredInEditorial: true },
    ],
    tags: ["Matrimony", "Fine-Art", "Editorial Wedding", "Bali"],
  },
  {
    id: "proj-2",
    slug: "aura-of-youth-unsika",
    title: "Aura of Youth — UNSIKA",
    subtitle: "UNSIKA Subhakti Honor Graduates Class",
    category: "Graduation",
    date: "July 2024",
    location: "Karawang, Indonesia",
    client: "Delapanbelas × UNSIKA Subhakti",
    featured: true,
    aspectRatio: "portrait",
    coverImage: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254633/18web/graduation-cohort-celebration.jpg",
    description: "Reimagining graduation documentation as fine art. Moving beyond standard studio setups into natural light architectural portraits celebrating intellect and individuality.",
    story: "Each graduate was invited to bring their personal thesis journals, cameras, or instruments, framing academic triumphs with deeply personal warmth.",
    images: [
      { id: "img-2-1", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254633/18web/graduation-cohort-celebration.jpg", caption: "Cohort camaraderie celebrating final defense", aspect: "landscape", featuredInEditorial: true },
      { id: "img-2-2", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254637/18web/portrait-raw-gaze-study.jpg", caption: "Monochrome close-up study in honor and pride", aspect: "portrait" },
    ],
    tags: ["Graduation", "Academic", "UNSIKA", "Karawang"],
  },
  {
    id: "proj-3",
    slug: "nisa-fathir-prewedding",
    title: "Nisa & Fathir",
    subtitle: "Cinematic engagement session in natural twilight",
    category: "Prewedding",
    date: "June 2024",
    location: "Karawang, West Java",
    client: "Nisa & Fathir",
    featured: true,
    aspectRatio: "landscape",
    coverImage: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254635/18web/prewedding-nisa-fathir-intimate.jpg",
    description: "Stunning cinematic black and white engagement session showing raw intimacy, unscripted glances, and natural motion.",
    story: "Delapanbelas provided unified visual direction with our signature typographical layouts and tone grading.",
    images: [
      { id: "img-3-1", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254635/18web/prewedding-nisa-fathir-intimate.jpg", caption: "Intimate embrace under soft dusk", aspect: "landscape", featuredInEditorial: true },
      { id: "img-3-2", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254631/18web/wedding-solitude-reflection.jpg", caption: "Sunset silhouettes walking the meadow", aspect: "landscape" },
    ],
    tags: ["Prewedding", "Engagement", "Karawang", "Cinematic"],
  },
  {
    id: "proj-4",
    slug: "navahamsa-celebration",
    title: "Navahamsa Celebration",
    subtitle: "SMK Insan Tazakka Milestone Documentation",
    category: "Event Documentation",
    date: "May 2024",
    location: "Karawang, Indonesia",
    client: "SMK Insan Tazakka",
    featured: true,
    aspectRatio: "landscape",
    coverImage: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254636/18web/event-navahamsa-grand-stage.jpg",
    description: "An immersive photo and video documentary capturing over five hundred students, alumni, and faculty in an evening of music, ceremony, and celebration.",
    story: "Documented through candid telephoto captures and wide-angle stage panoramas delivering high-energy emotional clarity.",
    images: [
      { id: "img-4-1", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254636/18web/event-navahamsa-grand-stage.jpg", caption: "Stage illumination and standing ovation", aspect: "landscape", featuredInEditorial: true },
      { id: "img-4-2", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254633/18web/graduation-cohort-celebration.jpg", caption: "Joyful group portrait of class leaders", aspect: "landscape" },
    ],
    tags: ["Event", "Celebration", "Documentary", "Karawang"],
  },
  {
    id: "proj-5",
    slug: "nocturne-solitude",
    title: "Nocturne Solitude",
    subtitle: "High fashion editorial for Atelier V",
    category: "Fashion",
    date: "August 2024",
    location: "Paris, France",
    client: "Vogue Scandinavia × Atelier V",
    featured: true,
    aspectRatio: "portrait",
    coverImage: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254639/18web/fashion-nocturne-silhouette.jpg",
    description: "An homage to minimalist couture. Structured wool silhouettes, monochrome austerity, and architectural shadows captured on medium-format digital.",
    story: "Shot between dusk and midnight in Haussmannian corridors and brutalist courtyards, focusing on silhouette, grain, and high-tension gaze.",
    images: [
      { id: "img-5-1", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254639/18web/fashion-nocturne-silhouette.jpg", caption: "Sculptural silhouette against pale limestone", aspect: "portrait", featuredInEditorial: true },
      { id: "img-5-2", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254641/18web/street-urban-pulse-midnight.jpg", caption: "Textural contrast of brushed wool and concrete", aspect: "portrait", featuredInEditorial: true },
    ],
    tags: ["Fashion", "High Couture", "Editorial"],
  },
  {
    id: "proj-6",
    slug: "quiet-monologue",
    title: "Quiet Monologue",
    subtitle: "A series of raw intimate portraiture",
    category: "Portrait",
    date: "September 2024",
    location: "Studio Delapanbelas, Karawang",
    client: "Studio Archive",
    featured: true,
    aspectRatio: "portrait",
    coverImage: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254637/18web/portrait-raw-gaze-study.jpg",
    description: "Stripped of elaborate props or makeup, this portrait series explores the vulnerability of uninterrupted human gaze.",
    story: "Conducted in a quiet neutral daylight studio with vintage prime optics.",
    images: [
      { id: "img-6-1", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254637/18web/portrait-raw-gaze-study.jpg", caption: "Natural window light and silent introspection", aspect: "portrait", featuredInEditorial: true },
      { id: "img-6-2", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254637/18web/portrait-window-shadows.jpg", caption: "Soft shadows highlighting bone structure", aspect: "portrait" },
    ],
    tags: ["Portrait", "Intimate", "Minimalist"],
  },
];

export const defaultScatterItems: ScatterItem[] = [
  {
    id: "sc-1",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254640/18web/product-essence-botanique.jpg",
    title: "Prism & Caustic",
    caption: "Macro light refractions through crystal flacon",
    category: "Still Life",
    order: 0,
  },
  {
    id: "sc-2",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254637/18web/portrait-window-shadows.jpg",
    title: "Gentle Touch",
    caption: "Hand against chalked limestone, 35mm study",
    category: "Fine Art",
    order: 1,
  },
  {
    id: "sc-3",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254635/18web/prewedding-nisa-fathir-intimate.jpg",
    title: "Velvet Reverie",
    caption: "Intimate parlor conversation at twilight",
    category: "Prewedding",
    order: 2,
  },
  {
    id: "sc-4",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254637/18web/portrait-raw-gaze-study.jpg",
    title: "Solitude & Oak",
    caption: "Resting gaze upon vintage bistro chair",
    category: "Portrait",
    order: 3,
  },
  {
    id: "sc-5",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254630/18web/wedding-veil-breeze.jpg",
    title: "Morning Linen",
    caption: "Sunlit daylight studio lounging",
    category: "Lifestyle",
    order: 4,
  },
  {
    id: "sc-6",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254631/18web/wedding-solitude-reflection.jpg",
    title: "Epistle & Pearl",
    caption: "Handmade botanical stationery & heirloom ear drop",
    category: "Detail",
    order: 5,
  },
  {
    id: "sc-7",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254629/18web/wedding-whispers-cover.jpg",
    title: "Carefree Bloom",
    caption: "Afternoon unhurried slumber on linen",
    category: "Intimate",
    order: 6,
  },
  {
    id: "sc-8",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254639/18web/fashion-nocturne-silhouette.jpg",
    title: "The Noir Jacket",
    caption: "Raw concrete studio standing posture, Autumn editorial",
    category: "Fashion",
    order: 7,
  },
  {
    id: "sc-9",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254633/18web/graduation-cohort-celebration.jpg",
    title: "UNSIKA Cohort",
    caption: "Academic achievement milestone portrait",
    category: "Graduation",
    order: 8,
  },
  {
    id: "sc-10",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254641/18web/street-urban-pulse-midnight.jpg",
    title: "Sovereign Pose",
    caption: "Seated posture under directional softbox",
    category: "Portrait",
    order: 9,
  },
];

const defaultSettings: WebsiteSettings = {
  studioName: "DELAPAN BELAS.",
  monogram: "DB",
  domain: "delapanbelas.pro",
  logoUrl: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254602/18web/delapanbelas-logo.png",
  tagline: "Capturing Moments, Creating Stories.",
  subTagline: "Delapanbelas Project — Creative Agency, Photography & Videography based in Karawang, Indonesia. We make ideas work.",
  heroHeadline: "Capturing Moments, Creating Stories.",
  heroSubtitle: "A creative agency, photography, and cinematic storytelling studio based in Karawang, Indonesia. We make ideas work.",
  heroCtaText: "Explore Portfolio",
  heroSlides: [
    {
      id: "slide-1",
      url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795439568/eg9xqwr2kuvo6vubmuyx.jpg",
      title: "Elena & Marcus",
      location: "Uluwatu, Bali",
      category: "Matrimonial Editorial",
      headline: "Capturing Moments, Creating Stories.",
      subtitle: "Delapan Belas — An independent fine-art photography studio & creative agency dedicated to cinematic observation, generous composition, and intimate storytelling.",
    },
    {
      id: "slide-2",
      url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254633/18web/graduation-cohort-celebration.jpg",
      title: "UNSIKA Subhakti Class",
      location: "Karawang, Indonesia",
      category: "Graduation Honor",
      headline: "Aura of Youth, Eternal Triumph.",
      subtitle: "Reimagining graduation documentation as fine art. Moving beyond standard studio setups into natural light architectural portraits celebrating intellect and individuality.",
    },
    {
      id: "slide-3",
      url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254635/18web/prewedding-nisa-fathir-intimate.jpg",
      title: "Nisa & Fathir",
      location: "Karawang, West Java",
      category: "Cinematic Prewedding",
      headline: "Golden Hour, Quiet Devotion.",
      subtitle: "Intimate destination and studio love sessions designed around authentic tenderness and quiet cinematic frames.",
    },
    {
      id: "slide-4",
      url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254639/18web/fashion-nocturne-silhouette.jpg",
      title: "Nocturne Atelier",
      location: "Studio Delapan Belas",
      category: "High Fashion & Editorial",
      headline: "Sculpted Shadow, Pure Texture.",
      subtitle: "Contemporary luxury, lookbooks and haute couture narratives engineered for maximum visual resonance.",
    },
  ],
  heroAutoplayInterval: 6,
  scatterHeadline: "The Scattered Archive",
  scatterSubtitle: "Delapanbelas Project asymmetric tapestry celebrating light, fabric, and human expression. Click any composition to inspect in high resolution.",
  scatterItems: defaultScatterItems,
  bioShort: "Based in Karawang, Indonesia, Delapanbelas.project is a creative agency and photography studio dedicated to capturing achievements, milestones, and celebrations with an editorial-grade aesthetic.",
  bioLong: "Founded on the belief that photography is visual poetry, Delapan Belas operates at the intersection of contemporary luxury, cinematic observation, and deep human connection. We have collaborated with couples, academic institutions, and brands across Indonesia.",
  philosophy: "The photograph is not an attempt to freeze time, but a quiet commitment to honor the feeling that lived inside it.",
  approach: "We reject formulaic poses and artificial filters. Every project begins with dialogue, moodboards, and intentional observation, creating a calm atmosphere where genuine emotions unfold.",
  founderName: "Delapan Belas Creative Team",
  founderImage: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795254637/18web/portrait-raw-gaze-study.jpg",
  whatsappNumber: "+6283806123055",
  contactEmail: "delapanbelas.pro@gmail.com",
  instagramHandle: "@delapanbelas.project",
  behanceUrl: "https://behance.net/delapanbelas",
  location: "Karawang, West Java, Indonesia",
  operatingHours: "Monday — Friday: 09:00 – 18:00 WIB",
  rightClickProtection: false,
  enableCustomCursor: true,
  defaultTheme: "light",
};

const defaultInquiries: Inquiry[] = [
  {
    id: "inq-1",
    name: "Aurelia Santoso",
    email: "aurelia.s@gmail.com",
    whatsapp: "+6281234567890",
    service: "Wedding Photography",
    eventDate: "2025-08-16",
    eventLocation: "Plataran Menteng, Jakarta",
    budget: "$2,000 - $3,500",
    message: "We love Delapan Belas editorial and cinematic style for our upcoming traditional & modern hybrid wedding.",
    status: "new",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "inq-2",
    name: "Dimas Pratama",
    email: "dimas.p@studio.id",
    whatsapp: "+6281987654321",
    service: "Graduation Photography",
    eventDate: "2025-07-20",
    eventLocation: "Universitas Singaperbangsa Karawang (UNSIKA)",
    budget: "$350 - $600",
    message: "Looking for an editorial graduation session for my master's degree with my close colleagues.",
    status: "contacted",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
];

function readDB(): DatabaseSchema {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      writeDB({
        projects: defaultProjects,
        categories: defaultCategories,
        services: defaultServices,
        inquiries: defaultInquiries,
        settings: defaultSettings,
      });
      return {
        projects: defaultProjects,
        categories: defaultCategories,
        services: defaultServices,
        inquiries: defaultInquiries,
        settings: defaultSettings,
      };
    }
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    const data = JSON.parse(raw);
    return {
      projects: data.projects || defaultProjects,
      categories: data.categories || defaultCategories,
      services: data.services || defaultServices,
      inquiries: data.inquiries || defaultInquiries,
      settings: { ...defaultSettings, ...(data.settings || {}) },
    };
  } catch (err) {
    console.error("Error reading db.json, returning default:", err);
    return {
      projects: defaultProjects,
      categories: defaultCategories,
      services: defaultServices,
      inquiries: defaultInquiries,
      settings: defaultSettings,
    };
  }
}

function writeDB(data: DatabaseSchema) {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing db.json:", err);
  }
}

export const getProjects = async (): Promise<Project[]> => {
  try {
    const dbProjects = await prisma.project.findMany({
      include: {
        images: {
          orderBy: { order: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    if (dbProjects && dbProjects.length > 0) {
      return dbProjects.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle,
        category: p.category,
        date: p.date,
        location: p.location,
        client: p.client || undefined,
        featured: p.featured,
        coverImage: p.coverImage,
        aspectRatio: (p.aspectRatio as "portrait" | "landscape" | "square") || "portrait",
        description: p.description,
        story: p.story || undefined,
        tags: p.tags,
        images: p.images.map((img) => ({
          id: img.id,
          url: img.url,
          caption: img.caption || undefined,
          aspect: (img.aspect as "portrait" | "landscape" | "square") || "portrait",
          featuredInEditorial: img.featuredInEditorial,
        })),
      }));
    }
  } catch (err) {
    console.warn("Prisma getProjects fallback to JSON store:", (err as Error).message);
  }
  return readDB().projects;
};

export const getProjectBySlug = async (slug: string): Promise<Project | null> => {
  try {
    const p = await prisma.project.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
      },
      include: {
        images: {
          orderBy: { order: "asc" },
        },
      },
    });
    if (p) {
      return {
        id: p.id,
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle,
        category: p.category,
        date: p.date,
        location: p.location,
        client: p.client || undefined,
        featured: p.featured,
        coverImage: p.coverImage,
        aspectRatio: (p.aspectRatio as "portrait" | "landscape" | "square") || "portrait",
        description: p.description,
        story: p.story || undefined,
        tags: p.tags,
        images: p.images.map((img) => ({
          id: img.id,
          url: img.url,
          caption: img.caption || undefined,
          aspect: (img.aspect as "portrait" | "landscape" | "square") || "portrait",
          featuredInEditorial: img.featuredInEditorial,
        })),
      };
    }
  } catch (err) {
    console.warn("Prisma getProjectBySlug fallback to JSON store:", (err as Error).message);
  }
  const projects = readDB().projects;
  return projects.find((p) => p.slug === slug || p.id === slug) || null;
};

export const createProject = async (data: Omit<Project, "id">): Promise<Project> => {
  const newId = `proj-${Date.now()}`;
  const newProject: Project = {
    ...data,
    id: newId,
  };

  try {
    await prisma.project.create({
      data: {
        id: newId,
        slug: data.slug,
        title: data.title,
        subtitle: data.subtitle || "",
        category: data.category,
        date: data.date,
        location: data.location,
        client: data.client || "",
        featured: Boolean(data.featured),
        aspectRatio: data.aspectRatio || "portrait",
        coverImage: data.coverImage,
        description: data.description,
        story: data.story || "",
        tags: data.tags || [],
        images: {
          create: (data.images || []).map((img, idx) => ({
            id: img.id || `img-${newId}-${idx}`,
            url: img.url,
            caption: img.caption || "",
            aspect: img.aspect || "portrait",
            featuredInEditorial: Boolean(img.featuredInEditorial),
            order: idx,
          })),
        },
      },
    });
  } catch (err) {
    console.warn("Prisma createProject error:", (err as Error).message);
  }

  const db = readDB();
  db.projects.unshift(newProject);
  writeDB(db);
  return newProject;
};

export const updateProject = async (id: string, data: Partial<Project>): Promise<Project | null> => {
  try {
    await prisma.project.updateMany({
      where: { OR: [{ id }, { slug: id }] },
      data: {
        ...(data.slug && { slug: data.slug }),
        ...(data.title && { title: data.title }),
        ...(data.subtitle !== undefined && { subtitle: data.subtitle }),
        ...(data.category && { category: data.category }),
        ...(data.date && { date: data.date }),
        ...(data.location && { location: data.location }),
        ...(data.client !== undefined && { client: data.client }),
        ...(data.featured !== undefined && { featured: data.featured }),
        ...(data.aspectRatio && { aspectRatio: data.aspectRatio }),
        ...(data.coverImage && { coverImage: data.coverImage }),
        ...(data.description && { description: data.description }),
        ...(data.story !== undefined && { story: data.story }),
        ...(data.tags && { tags: data.tags }),
      },
    });
  } catch (err) {
    console.warn("Prisma updateProject error:", (err as Error).message);
  }

  const db = readDB();
  const index = db.projects.findIndex((p) => p.id === id || p.slug === id);
  if (index === -1) return null;
  db.projects[index] = { ...db.projects[index], ...data };
  writeDB(db);
  return db.projects[index];
};

export const deleteProject = async (id: string): Promise<boolean> => {
  try {
    await prisma.project.deleteMany({
      where: { OR: [{ id }, { slug: id }] },
    });
  } catch (err) {
    console.warn("Prisma deleteProject error:", (err as Error).message);
  }

  const db = readDB();
  const initLength = db.projects.length;
  db.projects = db.projects.filter((p) => p.id !== id && p.slug !== id);
  if (db.projects.length !== initLength) {
    writeDB(db);
    return true;
  }
  return false;
};

export const getCategories = async (): Promise<Category[]> => {
  try {
    const cats = await prisma.category.findMany({
      orderBy: { order: "asc" },
    });
    if (cats && cats.length > 0) {
      return cats.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description || undefined,
      }));
    }
  } catch (err) {
    console.warn("Prisma getCategories fallback to JSON store:", (err as Error).message);
  }
  return readDB().categories;
};

export const getServices = async (): Promise<Service[]> => {
  try {
    const srvs = await prisma.service.findMany({
      orderBy: { order: "asc" },
    });
    if (srvs && srvs.length > 0) {
      return srvs.map((s) => ({
        id: s.id,
        name: s.name,
        tagline: s.tagline,
        description: s.description,
        price: s.price,
        deliverables: s.deliverables,
        image: s.image,
        categoryRef: s.categoryRef,
      }));
    }
  } catch (err) {
    console.warn("Prisma getServices fallback to JSON store:", (err as Error).message);
  }
  return readDB().services;
};

export const updateService = async (id: string, data: Partial<Service>): Promise<Service | null> => {
  try {
    await prisma.service.updateMany({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.tagline !== undefined && { tagline: data.tagline }),
        ...(data.description && { description: data.description }),
        ...(data.price && { price: data.price }),
        ...(data.deliverables && { deliverables: data.deliverables }),
        ...(data.image && { image: data.image }),
        ...(data.categoryRef && { categoryRef: data.categoryRef }),
      },
    });
  } catch (err) {
    console.warn("Prisma updateService error:", (err as Error).message);
  }

  const db = readDB();
  const index = db.services.findIndex((s) => s.id === id);
  if (index === -1) return null;
  db.services[index] = { ...db.services[index], ...data };
  writeDB(db);
  return db.services[index];
};

export const createService = async (data: Omit<Service, "id">): Promise<Service> => {
  const newId = `srv-${Date.now()}`;
  const newService: Service = {
    ...data,
    id: newId,
  };

  try {
    await prisma.service.create({
      data: {
        id: newId,
        name: data.name,
        tagline: data.tagline || "",
        description: data.description,
        price: data.price,
        deliverables: data.deliverables,
        image: data.image,
        categoryRef: data.categoryRef,
      },
    });
  } catch (err) {
    console.warn("Prisma createService error:", (err as Error).message);
  }

  const db = readDB();
  db.services.push(newService);
  writeDB(db);
  return newService;
};

export const deleteService = async (id: string): Promise<boolean> => {
  try {
    await prisma.service.deleteMany({
      where: { id },
    });
  } catch (err) {
    console.warn("Prisma deleteService error:", (err as Error).message);
  }

  const db = readDB();
  const initLength = db.services.length;
  db.services = db.services.filter((s) => s.id !== id);
  if (db.services.length !== initLength) {
    writeDB(db);
    return true;
  }
  return false;
};

export const getInquiries = async (): Promise<Inquiry[]> => {
  try {
    const inqs = await prisma.inquiry.findMany({
      orderBy: { createdAt: "desc" },
    });
    if (inqs && inqs.length > 0) {
      return inqs.map((i) => ({
        id: i.id,
        name: i.name,
        email: i.email,
        whatsapp: i.whatsapp,
        service: i.service,
        eventDate: i.eventDate,
        eventLocation: i.eventLocation,
        budget: i.budget,
        message: i.message,
        status: i.status as Inquiry["status"],
        createdAt: i.createdAt.toISOString(),
      }));
    }
  } catch (err) {
    console.warn("Prisma getInquiries fallback to JSON store:", (err as Error).message);
  }
  return readDB().inquiries;
};

export const createInquiry = async (data: Omit<Inquiry, "id" | "status" | "createdAt">): Promise<Inquiry> => {
  const newId = `inq-${Date.now()}`;
  const nowIso = new Date().toISOString();
  const newInq: Inquiry = {
    ...data,
    id: newId,
    status: "new",
    createdAt: nowIso,
  };

  try {
    await prisma.inquiry.create({
      data: {
        id: newId,
        name: data.name,
        email: data.email,
        whatsapp: data.whatsapp,
        service: data.service,
        eventDate: data.eventDate,
        eventLocation: data.eventLocation,
        budget: data.budget,
        message: data.message,
        status: "new",
      },
    });
  } catch (err) {
    console.warn("Prisma createInquiry error:", (err as Error).message);
  }

  const db = readDB();
  db.inquiries.unshift(newInq);
  writeDB(db);
  return newInq;
};

export const updateInquiryStatus = async (id: string, status: Inquiry["status"]): Promise<Inquiry | null> => {
  try {
    await prisma.inquiry.update({
      where: { id },
      data: { status },
    });
  } catch (err) {
    console.warn("Prisma updateInquiryStatus error:", (err as Error).message);
  }

  const db = readDB();
  const index = db.inquiries.findIndex((i) => i.id === id);
  if (index === -1) return null;
  db.inquiries[index].status = status;
  writeDB(db);
  return db.inquiries[index];
};

export const deleteInquiry = async (id: string): Promise<boolean> => {
  try {
    await prisma.inquiry.delete({
      where: { id },
    });
  } catch (err) {
    console.warn("Prisma deleteInquiry error:", (err as Error).message);
  }

  const db = readDB();
  const initLength = db.inquiries.length;
  db.inquiries = db.inquiries.filter((i) => i.id !== id);
  if (db.inquiries.length !== initLength) {
    writeDB(db);
    return true;
  }
  return false;
};

export const getSettings = async (): Promise<WebsiteSettings> => {
  try {
    const [dbSettings, slides, scatter] = await Promise.all([
      prisma.websiteSettings.findUnique({ where: { id: "settings-1" } }),
      prisma.heroSlide.findMany({ orderBy: { order: "asc" } }),
      prisma.scatterItem.findMany({ orderBy: { order: "asc" } }),
    ]);

    if (dbSettings) {
      let finalScatter: ScatterItem[] = scatter.map((sc, i) => ({
        id: sc.id,
        url: sc.url,
        title: sc.title,
        caption: sc.caption || undefined,
        category: sc.category,
        order: sc.order ?? i,
      }));

      if (finalScatter.length === 0) {
        finalScatter = defaultScatterItems;
        // Seed default items to DB asynchronously
        Promise.all(
          defaultScatterItems.map((it, idx) =>
            prisma.scatterItem.upsert({
              where: { id: it.id },
              update: {},
              create: {
                id: it.id,
                url: it.url,
                title: it.title,
                caption: it.caption || "",
                category: it.category,
                order: idx,
              },
            }).catch(() => {})
          )
        ).catch(() => {});
      }

      return {
        studioName: dbSettings.studioName,
        monogram: dbSettings.monogram,
        domain: dbSettings.domain,
        logoUrl: dbSettings.logoUrl,
        tagline: dbSettings.tagline,
        subTagline: dbSettings.subTagline,
        heroHeadline: dbSettings.heroHeadline,
        heroSubtitle: dbSettings.heroSubtitle,
        heroCtaText: dbSettings.heroCtaText,
        heroAutoplayInterval: dbSettings.heroAutoplayInterval,
        scatterHeadline: dbSettings.scatterHeadline || "The Scattered Archive",
        scatterSubtitle: dbSettings.scatterSubtitle || "Delapanbelas Project asymmetric tapestry celebrating light, fabric, and human expression. Click any composition to inspect in high resolution.",
        scatterItems: finalScatter,
        heroSlides: slides.map((sl) => ({
          id: sl.id,
          url: sl.url,
          title: sl.title,
          location: sl.location,
          category: sl.category,
          headline: sl.headline || undefined,
          subtitle: sl.subtitle || undefined,
          ctaText: sl.ctaText || undefined,
          ctaLink: sl.ctaLink || undefined,
        })),
        bioShort: dbSettings.bioShort,
        bioLong: dbSettings.bioLong,
        philosophy: dbSettings.philosophy,
        approach: dbSettings.approach,
        founderName: dbSettings.founderName,
        founderImage: dbSettings.founderImage,
        whatsappNumber: dbSettings.whatsappNumber,
        contactEmail: dbSettings.contactEmail,
        instagramHandle: dbSettings.instagramHandle,
        behanceUrl: dbSettings.behanceUrl,
        location: dbSettings.location,
        operatingHours: dbSettings.operatingHours,
        rightClickProtection: dbSettings.rightClickProtection,
        enableCustomCursor: dbSettings.enableCustomCursor,
        defaultTheme: (dbSettings.defaultTheme as "light" | "dark") || "light",
      };
    }
  } catch (err) {
    console.warn("Prisma getSettings fallback to JSON store:", (err as Error).message);
  }

  const db = readDB();
  if (!db.settings.heroSlides || db.settings.heroSlides.length === 0) {
    db.settings.heroSlides = defaultSettings.heroSlides;
    db.settings.heroAutoplayInterval = db.settings.heroAutoplayInterval || 6;
    writeDB(db);
  }
  if (!db.settings.scatterItems || db.settings.scatterItems.length === 0) {
    db.settings.scatterItems = defaultScatterItems;
    db.settings.scatterHeadline = db.settings.scatterHeadline || defaultSettings.scatterHeadline;
    db.settings.scatterSubtitle = db.settings.scatterSubtitle || defaultSettings.scatterSubtitle;
    writeDB(db);
  }
  return db.settings;
};

export const updateSettings = async (data: Partial<WebsiteSettings>): Promise<WebsiteSettings> => {
  try {
    await prisma.websiteSettings.upsert({
      where: { id: "settings-1" },
      update: {
        ...(data.studioName && { studioName: data.studioName }),
        ...(data.monogram && { monogram: data.monogram }),
        ...(data.domain && { domain: data.domain }),
        ...(data.logoUrl && { logoUrl: data.logoUrl }),
        ...(data.tagline && { tagline: data.tagline }),
        ...(data.subTagline && { subTagline: data.subTagline }),
        ...(data.heroHeadline && { heroHeadline: data.heroHeadline }),
        ...(data.heroSubtitle && { heroSubtitle: data.heroSubtitle }),
        ...(data.heroCtaText && { heroCtaText: data.heroCtaText }),
        ...(data.heroAutoplayInterval !== undefined && { heroAutoplayInterval: data.heroAutoplayInterval }),
        ...(data.scatterHeadline !== undefined && { scatterHeadline: data.scatterHeadline }),
        ...(data.scatterSubtitle !== undefined && { scatterSubtitle: data.scatterSubtitle }),
        ...(data.bioShort && { bioShort: data.bioShort }),
        ...(data.bioLong && { bioLong: data.bioLong }),
        ...(data.philosophy && { philosophy: data.philosophy }),
        ...(data.approach && { approach: data.approach }),
        ...(data.founderName && { founderName: data.founderName }),
        ...(data.founderImage && { founderImage: data.founderImage }),
        ...(data.whatsappNumber && { whatsappNumber: data.whatsappNumber }),
        ...(data.contactEmail && { contactEmail: data.contactEmail }),
        ...(data.instagramHandle && { instagramHandle: data.instagramHandle }),
        ...(data.behanceUrl && { behanceUrl: data.behanceUrl }),
        ...(data.location && { location: data.location }),
        ...(data.operatingHours && { operatingHours: data.operatingHours }),
        ...(data.rightClickProtection !== undefined && { rightClickProtection: data.rightClickProtection }),
        ...(data.enableCustomCursor !== undefined && { enableCustomCursor: data.enableCustomCursor }),
        ...(data.defaultTheme && { defaultTheme: data.defaultTheme }),
      },
      create: {
        id: "settings-1",
        studioName: data.studioName || "DELAPAN BELAS.",
        monogram: data.monogram || "DB",
        domain: data.domain || "delapanbelas.pro",
        logoUrl: data.logoUrl || "",
        tagline: data.tagline || "",
        subTagline: data.subTagline || "",
        heroHeadline: data.heroHeadline || "Capturing Moments, Creating Stories.",
        heroSubtitle: data.heroSubtitle || "",
        heroCtaText: data.heroCtaText || "Explore Portfolio",
        heroAutoplayInterval: data.heroAutoplayInterval || 6,
        scatterHeadline: data.scatterHeadline || "The Scattered Archive",
        scatterSubtitle: data.scatterSubtitle || "",
        bioShort: data.bioShort || "",
        bioLong: data.bioLong || "",
        philosophy: data.philosophy || "",
        approach: data.approach || "",
        founderName: data.founderName || "Delapan Belas Creative Team",
        founderImage: data.founderImage || "",
        whatsappNumber: data.whatsappNumber || "",
        contactEmail: data.contactEmail || "",
        instagramHandle: data.instagramHandle || "",
        behanceUrl: data.behanceUrl || "",
        location: data.location || "Karawang, West Java, Indonesia",
        operatingHours: data.operatingHours || "",
        rightClickProtection: Boolean(data.rightClickProtection),
        enableCustomCursor: Boolean(data.enableCustomCursor ?? true),
        defaultTheme: data.defaultTheme || "light",
      },
    });

    if (data.heroSlides && Array.isArray(data.heroSlides)) {
      // Re-create hero slides to preserve order
      await prisma.heroSlide.deleteMany();
      for (let i = 0; i < data.heroSlides.length; i++) {
        const slide = data.heroSlides[i];
        await prisma.heroSlide.create({
          data: {
            id: slide.id || `slide-${Date.now()}-${i}`,
            url: slide.url,
            title: slide.title,
            location: slide.location,
            category: slide.category,
            headline: slide.headline || "",
            subtitle: slide.subtitle || "",
            ctaText: slide.ctaText || "Explore Portfolio",
            ctaLink: slide.ctaLink || "/portfolio",
            order: i,
          },
        });
      }
    }

    if (data.scatterItems && Array.isArray(data.scatterItems)) {
      // Re-create scatter items to preserve order
      await prisma.scatterItem.deleteMany();
      for (let i = 0; i < data.scatterItems.length; i++) {
        const item = data.scatterItems[i];
        await prisma.scatterItem.create({
          data: {
            id: item.id || `sc-${Date.now()}-${i}`,
            url: item.url,
            title: item.title,
            caption: item.caption || "",
            category: item.category,
            order: i,
          },
        });
      }
    }
  } catch (err) {
    console.warn("Prisma updateSettings error:", (err as Error).message);
  }

  const db = readDB();
  db.settings = { ...db.settings, ...data };
  writeDB(db);
  return db.settings;
};
