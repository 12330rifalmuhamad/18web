import fs from "fs";
import path from "path";
import { Project, Category, Service, Inquiry, Invoice, InvoiceDesignConfig, InvoiceItem, InvoiceStatus, StudioJob, JobChecklistItem, JobPriority, JobStage, JobCategory, SocialPost, SocialPostFormat, SocialPostStatus, SocialSlide, SocialTemplateType, WebsiteSettings, HeroSlide, ScatterItem } from "./types";
import { generateInvoiceRefNumber } from "./invoiceFormat";
import prisma from "./prisma";

const DATA_FILE = path.join(process.cwd(), "data", "db.json");

interface DatabaseSchema {
  projects: Project[];
  categories: Category[];
  services: Service[];
  inquiries: Inquiry[];
  invoices: Invoice[];
  jobs?: StudioJob[];
  socialPosts?: SocialPost[];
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
    image: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882951/public/18web/vklgdi0floutwc7kdvbi.jpg",
    categoryRef: "wedding",
  },
  {
    id: "srv-2",
    name: "Prewedding Session",
    tagline: "Intimate cinematic love stories",
    description: "Curated destination or studio love sessions designed around your unique personal style, wardrobe direction, and natural intimacy.",
    price: "From Rp 2.500.000",
    deliverables: ["4-6 hours session", "2-3 location changes", "60 curated & retouched editorial images", "1 framed 20x30 fine art print", "Digital showcase gallery"],
    image: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882923/public/18web/c23gzecvtp3kggqq27ej.jpg",
    categoryRef: "prewedding",
  },
  {
    id: "srv-3",
    name: "Graduation Photography",
    tagline: "Honoring academic excellence",
    description: "Refined campus and studio sessions commemorating educational milestones (UNSIKA, UBP Karawang, and universities) with prestige and warmth.",
    price: "From Rp 750.000",
    deliverables: ["2 hours private or group session", "Campus & architectural backdrops", "35 retouched high-resolution deliverables", "Individual & family heirloom portraits"],
    image: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882497/ihvhl3th0gztkf4gfxkf.jpg",
    categoryRef: "graduation",
  },
  {
    id: "srv-4",
    name: "Event Documentation",
    tagline: "Dynamic atmosphere & unscripted emotion",
    description: "Discreet yet comprehensive coverage of Corporate Outbound, Team Building, School Celebrations, Conferences, and Cultural gatherings.",
    price: "From Rp 1.800.000",
    deliverables: ["Comprehensive multi-hour event coverage", "Express 24h highlight delivery for press/social", "High-res print & web optimized archives"],
    image: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349653/lyqj4rgwqupqdnn0nngs.jpg",
    categoryRef: "event-documentation",
  },
  {
    id: "srv-5",
    name: "Portrait Photography",
    tagline: "Soulful, honest, striking character studies",
    description: "Bespoke studio and on-location portraits for graduates, executives, creators, and individuals seeking magazine-grade representation.",
    price: "From Rp 950.000",
    deliverables: ["90-minute session with creative lighting", "Multiple outfit & mood changes", "15 signature master retouched portraits", "Full commercial usage rights"],
    image: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349630/nadras4zitvos0vxxzsq.jpg",
    categoryRef: "portrait",
  },
  {
    id: "srv-6",
    name: "Commercial & Editorial",
    tagline: "Campaign visuals that define brand identity",
    description: "High-concept creative direction, lookbooks, action documentaries, and corporate narratives engineered for maximum visual resonance.",
    price: "From Rp 3.500.000",
    deliverables: ["Pre-production moodboarding & casting", "Full studio or location team", "High-res commercial deliverables with raw assets", "Global advertising license"],
    image: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349598/vevytn3xifzvqja1ymct.jpg",
    categoryRef: "commercial",
  },
  {
    id: "srv-7",
    name: "Product & Still-Life",
    tagline: "Tactile elegance and sculptural light",
    description: "Minimalist, luxury still-life photography for keepsakes, jewelry, merchandise, and designer objects with exquisite textural fidelity.",
    price: "From Rp 1.200.000",
    deliverables: ["Macro & atmospheric styling", "Prop curation and custom set design", "E-commerce clean cutouts & lifestyle banners", "Color-calibrated precision"],
    image: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882502/mmawpdqimw3qlpnsyhja.jpg",
    categoryRef: "product-photography",
  },
];

const defaultProjects: Project[] = [
  {
    id: "proj-1",
    slug: "monochrome-quiet-devotion",
    title: "Quiet Devotion",
    subtitle: "Monochrome engagement session beneath open woodland canopy",
    category: "Prewedding",
    date: "November 2024",
    location: "Karawang, West Java",
    client: "Private Prewedding Commission",
    featured: true,
    aspectRatio: "landscape",
    coverImage: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882923/public/18web/c23gzecvtp3kggqq27ej.jpg",
    description: "Stripped of distraction and bathed in diffused afternoon sky, this black-and-white prewedding study honors unscripted glances, calm movement, and sincere intimacy.",
    story: "Shot along quiet woodland clearings in Karawang, Delapan Belas embraced timeless monochrome grading so every gesture, smile, and shared step takes center stage.",
    images: [
      { id: "img-1-1", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882923/public/18web/c23gzecvtp3kggqq27ej.jpg", caption: "Quiet stillness beneath open woodland trees", aspect: "landscape", featuredInEditorial: true },
      { id: "img-1-2", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882503/ictw1fdujqnbdg48tuyg.jpg", caption: "Unscripted steps side by side through soft twilight", aspect: "landscape", featuredInEditorial: true },
    ],
    tags: ["Prewedding", "Monochrome", "Karawang", "Cinematic"],
  },
  {
    id: "proj-2",
    slug: "scholars-grace-ubp-karawang",
    title: "Scholar’s Grace — UBP Karawang",
    subtitle: "Editorial graduation portraiture celebrating academic triumph",
    category: "Graduation",
    date: "December 2024",
    location: "UBP Karawang, Indonesia",
    client: "UBP Karawang Graduates",
    featured: true,
    aspectRatio: "landscape",
    coverImage: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882497/ihvhl3th0gztkf4gfxkf.jpg",
    description: "Reimagining campus graduation documentation as fine art. Blending warm natural corridor light, iconic Rectorate architecture, and intimate keepsake details.",
    story: "From joyful campus milestone frames to expressive diagonal angles and monochrome stole studies, every portrait celebrates years of dedication with poised elegance.",
    images: [
      { id: "img-2-1", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882497/ihvhl3th0gztkf4gfxkf.jpg", caption: "Radiant corridor portrait framed by natural greenery", aspect: "landscape", featuredInEditorial: true },
      { id: "img-2-2", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349641/bqvbjafvgghzq8e3cplo.jpg", caption: "Celebratory cap-and-gown portrait before UBP Rectorate", aspect: "portrait", featuredInEditorial: true },
      { id: "img-2-3", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882936/public/18web/hf0a0ltk7gt5vcbng0cv.jpg", caption: "Expressive diagonal composition honoring academic pride", aspect: "landscape" },
      { id: "img-2-4", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882497/odfw7s3zsdfwpywa0y9t.jpg", caption: "Close study of brocade kebaya and purple honor medallion", aspect: "portrait" },
      { id: "img-2-5", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882496/letvdj6iro2ylgkpzcxi.jpg", caption: "Monochrome tonal portrait of honor sash and toga", aspect: "landscape" },
    ],
    tags: ["Graduation", "UBP Karawang", "Editorial", "Portrait"],
  },
  {
    id: "proj-3",
    slug: "woodland-team-expedition",
    title: "Woodland Expedition — Team Building",
    subtitle: "Full-day outdoor gathering, cooperative games, and ATV trail documentation",
    category: "Event Documentation",
    date: "December 2024",
    location: "Pine Forest, West Java",
    client: "Corporate Outbound Gathering",
    featured: true,
    aspectRatio: "landscape",
    coverImage: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349653/lyqj4rgwqupqdnn0nngs.jpg",
    description: "An energetic full-day documentary capturing corporate camaraderie beneath towering pines—spanning cooperative team games, wide group portraits, and ATV woodland trails.",
    story: "Combining wide environmental storytelling with crisp candid action frames to preserve every laugh, rally cry, and shared victory.",
    images: [
      { id: "img-3-1", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349653/lyqj4rgwqupqdnn0nngs.jpg", caption: "Cooperative team challenge amid tall woodland pines", aspect: "landscape", featuredInEditorial: true },
      { id: "img-3-2", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349614/oyydrmmj2n6czh5yxug5.jpg", caption: "Opening rally and spirited gathering at the start arch", aspect: "landscape" },
      { id: "img-3-3", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349641/sqcnwukmzinygu8vllel.jpg", caption: "Candid briefing moments along forest adventure course", aspect: "landscape" },
      { id: "img-3-4", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882876/public/18web/nxrmdwrpumdllengckfl.jpg", caption: "Full team solidarity portrait under the pine canopy", aspect: "landscape" },
      { id: "img-3-5", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882506/wbkjbvwy8w0qy6iabl3l.jpg", caption: "Wide gathering celebrating team unity", aspect: "landscape" },
      { id: "img-3-6", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349650/vv4j8vcvyxct0hgz7kug.jpg", caption: "ATV trail riding along forested dirt track", aspect: "portrait", featuredInEditorial: true },
      { id: "img-3-7", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795439567/xuxalzi1ru2t9i69gyzy.jpg", caption: "Joyful ATV trail expedition through green foliage", aspect: "portrait" },
      { id: "img-3-8", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795439568/tnsdjorcrtmr5wg4f1ya.jpg", caption: "Muddy trail ride and unscripted energy", aspect: "portrait" },
    ],
    tags: ["Event", "Team Building", "Outbound", "Documentary"],
  },
  {
    id: "proj-4",
    slug: "tactical-woodland-paintball",
    title: "Woodland Tactics — Paintball Arena",
    subtitle: "High-intensity outdoor combat simulation documentary",
    category: "Event Documentation",
    date: "December 2024",
    location: "Pine Forest, West Java",
    client: "Outdoor Tactical Outbound",
    featured: true,
    aspectRatio: "landscape",
    coverImage: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349598/vevytn3xifzvqja1ymct.jpg",
    description: "Cinematic documentary coverage inside the misty woodland paintball arena—capturing team formations, tactical cover behind mossy logs, and focused anticipation.",
    story: "Shot on telephoto primes through natural forest foregrounds to immerse the viewer inside the tension and camaraderie of the game.",
    images: [
      { id: "img-4-1", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349598/vevytn3xifzvqja1ymct.jpg", caption: "Focused aim over mossy timber cover in misty light", aspect: "landscape", featuredInEditorial: true },
      { id: "img-4-2", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349648/hvo5mg0wwj9pvb3htpcr.jpg", caption: "Squad portrait in full camouflage gear before match start", aspect: "landscape" },
      { id: "img-4-3", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349593/f18fq6hd8kuc7juy10bx.jpg", caption: "Advancing across the open forest clearing", aspect: "landscape" },
      { id: "img-4-4", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349572/sgsuz0p8wgesc5kh71mm.jpg", caption: "Framed through foliage taking tactical cover", aspect: "landscape" },
      { id: "img-4-5", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349613/ooj6z6xum8elufmzaqd5.jpg", caption: "Teammates holding position along forest ridge", aspect: "portrait" },
      { id: "img-4-6", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795439568/eg9xqwr2kuvo6vubmuyx.jpg", caption: "Close action behind timber barricade", aspect: "portrait" },
      { id: "img-4-7", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795439404/18web/eof7npoj3injcrkmkddj.jpg", caption: "Atmospheric portrait amid outdoor combat simulation", aspect: "portrait" },
    ],
    tags: ["Event", "Paintball", "Action", "Documentary"],
  },
  {
    id: "proj-5",
    slug: "crimson-heritage-graduation",
    title: "Crimson & Heritage — Graduation Series",
    subtitle: "Architectural portraits, lakeside dock reflections, and heirloom details",
    category: "Graduation",
    date: "December 2024",
    location: "Karawang, Indonesia",
    client: "Graduation Commission",
    featured: false,
    aspectRatio: "portrait",
    coverImage: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349630/nadras4zitvos0vxxzsq.jpg",
    description: "An editorial graduation collection weaving maroon brocade kebaya, classic batik craftsmanship, high-angle geometry, and quiet lakeside reflection.",
    story: "Crafted with serene directional light and subtle monochrome detail plates celebrating personal heritage and academic pride.",
    images: [
      { id: "img-5-1", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349630/nadras4zitvos0vxxzsq.jpg", caption: "Architectural column portrait in maroon brocade & batik", aspect: "portrait", featuredInEditorial: true },
      { id: "img-5-2", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349604/f3o8cby6waujpnckvvim.jpg", caption: "High-angle courtyard composition with crimson heels", aspect: "portrait", featuredInEditorial: true },
      { id: "img-5-3", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349590/qp59lz0onv6bnk22iytd.jpg", caption: "Poised architectural study along sunlit facade", aspect: "portrait" },
      { id: "img-5-4", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349570/ghy6j1fx6d7hndal92k3.jpg", caption: "Monochrome detail of lace cuff and ivory pointed heels", aspect: "portrait", featuredInEditorial: true },
      { id: "img-5-5", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349585/gf14kdhsyp49p1qau9tf.jpg", caption: "Serene lakeside dock portrait surrounded by reflections", aspect: "portrait" },
      { id: "img-5-6", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349664/s2m1jh8ridq9zj5fxxdm.jpg", caption: "Outdoor garden graduation portrait in classic black toga", aspect: "portrait" },
      { id: "img-5-7", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882502/mmawpdqimw3qlpnsyhja.jpg", caption: "UNSIKA diploma folio, honor stole, and ivory heels flat-lay", aspect: "portrait" },
      { id: "img-5-8", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882497/ytt48xwpay0goybn2vck.jpg", caption: "Hand-held UNSIKA emblem framed over pastel lace kebaya", aspect: "portrait" },
    ],
    tags: ["Graduation", "Heritage", "Editorial", "Karawang"],
  },
  {
    id: "proj-6",
    slug: "emerald-vows-sacred-details",
    title: "Emerald Vows — Sacred Details",
    subtitle: "Minimalist botanical wedding ring study in quiet natural light",
    category: "Wedding",
    date: "November 2024",
    location: "Karawang, West Java",
    client: "Matrimonial Archive",
    featured: false,
    aspectRatio: "portrait",
    coverImage: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882951/public/18web/vklgdi0floutwc7kdvbi.jpg",
    description: "A serene macro study pairing twin silver wedding bands with deep organic palm textures—capturing the understated symbol of lifelong promise.",
    story: "Photographed in soft ambient shade to let natural leaf veins and metallic reflections speak in quiet harmony.",
    images: [
      { id: "img-6-1", url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882951/public/18web/vklgdi0floutwc7kdvbi.jpg", caption: "Twin silver rings resting along an emerald palm frond", aspect: "portrait", featuredInEditorial: true },
    ],
    tags: ["Wedding", "Detail", "Still Life", "Matrimony"],
  },
];

export const defaultScatterItems: ScatterItem[] = [
  {
    id: "sc-1",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882951/public/18web/vklgdi0floutwc7kdvbi.jpg",
    title: "Emerald Vows",
    caption: "Twin silver wedding bands resting along a deep emerald palm frond",
    category: "Wedding",
    order: 0,
  },
  {
    id: "sc-2",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349570/ghy6j1fx6d7hndal92k3.jpg",
    title: "Heels & Lace",
    caption: "Monochrome study of embroidered kebaya cuff and ivory pointed heels",
    category: "Detail",
    order: 1,
  },
  {
    id: "sc-3",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349585/gf14kdhsyp49p1qau9tf.jpg",
    title: "Pier Reverie",
    caption: "Serene lakeside graduation portrait seated along weathered timber dock",
    category: "Graduation",
    order: 2,
  },
  {
    id: "sc-4",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349630/nadras4zitvos0vxxzsq.jpg",
    title: "Crimson & Stone",
    caption: "Architectural portrait balancing maroon brocade kebaya and minimalist columns",
    category: "Portrait",
    order: 3,
  },
  {
    id: "sc-5",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882502/mmawpdqimw3qlpnsyhja.jpg",
    title: "Academic Heirloom",
    caption: "Maroon UNSIKA diploma folio, honor stole, and ivory heels on morning turf",
    category: "Still Life",
    order: 4,
  },
  {
    id: "sc-6",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882497/ytt48xwpay0goybn2vck.jpg",
    title: "Ribbon & Emblem",
    caption: "Pastel lace kebaya paired with the UNSIKA honor stole emblem",
    category: "Graduation",
    order: 5,
  },
  {
    id: "sc-7",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882497/odfw7s3zsdfwpywa0y9t.jpg",
    title: "Lace & Medallion",
    caption: "Intricate ivory brocade texture beneath ceremonial purple honor ribbon",
    category: "Detail",
    order: 6,
  },
  {
    id: "sc-8",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349641/bqvbjafvgghzq8e3cplo.jpg",
    title: "Campus Triumph",
    caption: "Radiant milestone portrait before the UBP Karawang Rectorate facade",
    category: "Graduation",
    order: 7,
  },
  {
    id: "sc-9",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349604/f3o8cby6waujpnckvvim.jpg",
    title: "Elevated Poise",
    caption: "High-angle courtyard portrait blending traditional batik and modern geometry",
    category: "Editorial",
    order: 8,
  },
  {
    id: "sc-10",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349650/vv4j8vcvyxct0hgz7kug.jpg",
    title: "Forest Trail",
    caption: "Mid-trail woodland ATV documentary frame amid pine canopy",
    category: "Outdoor Event",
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
      url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882923/public/18web/c23gzecvtp3kggqq27ej.jpg",
      title: "Quiet Devotion",
      location: "Karawang, West Java",
      category: "Monochrome Prewedding",
      headline: "Capturing Moments, Creating Stories.",
      subtitle: "Delapan Belas — An independent fine-art photography studio & creative agency dedicated to cinematic observation, generous composition, and intimate storytelling.",
    },
    {
      id: "slide-2",
      url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882497/ihvhl3th0gztkf4gfxkf.jpg",
      title: "Scholar's Grace",
      location: "UBP Karawang, Indonesia",
      category: "Graduation Editorial",
      headline: "Honoring Academic Milestones.",
      subtitle: "Refined campus portraiture celebrating intellect, dedication, and timeless elegance in natural daylight.",
    },
    {
      id: "slide-3",
      url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349653/lyqj4rgwqupqdnn0nngs.jpg",
      title: "Collective Momentum",
      location: "Pine Forest, West Java",
      category: "Corporate Team Building",
      headline: "Shared Energy, Unscripted Joy.",
      subtitle: "Dynamic documentary photography capturing team camaraderie, outdoor adventure, and collective spirit.",
    },
    {
      id: "slide-4",
      url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349598/vevytn3xifzvqja1ymct.jpg",
      title: "Woodland Tactics",
      location: "Outdoor Outbound Arena",
      category: "Action Documentary",
      headline: "Focus Under Forest Canopy.",
      subtitle: "Cinematic outdoor action frames preserving intense camaraderie and atmospheric woodland light.",
    },
    {
      id: "slide-5",
      url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882503/ictw1fdujqnbdg48tuyg.jpg",
      title: "Silent Promenade",
      location: "Karawang, Indonesia",
      category: "Cinematic Engagement",
      headline: "Timeless Frames, Pure Emotion.",
      subtitle: "Unscripted walks and monochrome intimacy tailored with calm editorial direction.",
    },
  ],
  heroAutoplayInterval: 6,
  scatterHeadline: "The Scattered Archive",
  scatterSubtitle: "Delapanbelas Project asymmetric tapestry celebrating light, texture, and genuine emotion. Click any composition to inspect in high resolution.",
  scatterItems: defaultScatterItems,
  bioShort: "Based in Karawang, Indonesia, Delapanbelas.project is a creative agency and photography studio dedicated to capturing achievements, milestones, and celebrations with an editorial-grade aesthetic.",
  bioLong: "Founded on the belief that photography is visual poetry, Delapan Belas operates at the intersection of contemporary luxury, cinematic observation, and deep human connection. We have collaborated with couples, academic institutions, and brands across Indonesia.",
  philosophy: "The photograph is not an attempt to freeze time, but a quiet commitment to honor the feeling that lived inside it.",
  approach: "We reject formulaic poses and artificial filters. Every project begins with dialogue, moodboards, and intentional observation, creating a calm atmosphere where genuine emotions unfold.",
  founderName: "Delapan Belas Creative Team",
  founderImage: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882951/public/18web/vklgdi0floutwc7kdvbi.jpg",
  whatsappNumber: "+6283806123055",
  contactEmail: "delapanbelas.pro@gmail.com",
  instagramHandle: "@delapanbelas.project",
  behanceUrl: "https://behance.net/delapanbelas",
  location: "Karawang, West Java, Indonesia",
  operatingHours: "Monday — Friday: 09:00 – 18:00 WIB",
  rightClickProtection: false,
  enableCustomCursor: true,
  defaultTheme: "light",
  bankName: "BCA",
  bankAccountNumber: "",
  bankAccountHolder: "Delapan Belas Studio",
  invoiceTerms: "Down payment (DP) 30% diperlukan untuk mengunci tanggal. Pelunasan maksimal H-3 sebelum acara atau sebelum pengiriman hasil akhir.",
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
      const initialData: DatabaseSchema = {
        projects: defaultProjects,
        categories: defaultCategories,
        services: defaultServices,
        inquiries: defaultInquiries,
        invoices: [],
        jobs: [],
        socialPosts: [],
        settings: defaultSettings,
      };
      writeDB(initialData);
      return initialData;
    }
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    const data = JSON.parse(raw);
    return {
      projects: data.projects || defaultProjects,
      categories: data.categories || defaultCategories,
      services: data.services || defaultServices,
      inquiries: data.inquiries || defaultInquiries,
      invoices: data.invoices || [],
      jobs: data.jobs || [],
      socialPosts: data.socialPosts || [],
      settings: { ...defaultSettings, ...(data.settings || {}) },
    };
  } catch (err) {
    console.error("Error reading db.json, returning default:", err);
    return {
      projects: defaultProjects,
      categories: defaultCategories,
      services: defaultServices,
      inquiries: defaultInquiries,
      invoices: [],
      jobs: [],
      socialPosts: [],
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
        notes: i.notes || "",
        estimatedValue: i.estimatedValue ?? 0,
        followUpDate: i.followUpDate || "",
        createdAt: i.createdAt.toISOString(),
      }));
    }
  } catch (err) {
    console.warn("Prisma getInquiries fallback to JSON store:", (err as Error).message);
  }
  return readDB().inquiries;
};

export const createInquiry = async (
  data: Omit<Inquiry, "id" | "status" | "createdAt"> & { status?: Inquiry["status"] }
): Promise<Inquiry> => {
  const newId = `inq-${Date.now()}`;
  const nowIso = new Date().toISOString();
  const status: Inquiry["status"] = data.status || "new";
  const newInq: Inquiry = {
    ...data,
    id: newId,
    status,
    notes: data.notes || "",
    estimatedValue: data.estimatedValue ?? 0,
    followUpDate: data.followUpDate || "",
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
        status,
        notes: data.notes || "",
        estimatedValue: data.estimatedValue ?? 0,
        followUpDate: data.followUpDate || "",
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

export const updateInquiry = async (
  id: string,
  data: Partial<Omit<Inquiry, "id" | "createdAt">>
): Promise<Inquiry | null> => {
  try {
    await prisma.inquiry.update({
      where: { id },
      data: {
        ...(data.status !== undefined && { status: data.status }),
        ...(data.notes !== undefined && { notes: data.notes }),
        ...(data.estimatedValue !== undefined && { estimatedValue: Math.max(0, Math.round(data.estimatedValue)) }),
        ...(data.followUpDate !== undefined && { followUpDate: data.followUpDate }),
        ...(data.name !== undefined && { name: data.name }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.whatsapp !== undefined && { whatsapp: data.whatsapp }),
        ...(data.service !== undefined && { service: data.service }),
        ...(data.eventDate !== undefined && { eventDate: data.eventDate }),
        ...(data.eventLocation !== undefined && { eventLocation: data.eventLocation }),
        ...(data.budget !== undefined && { budget: data.budget }),
        ...(data.message !== undefined && { message: data.message }),
      },
    });
  } catch (err) {
    console.warn("Prisma updateInquiry error:", (err as Error).message);
  }

  const db = readDB();
  const index = db.inquiries.findIndex((i) => i.id === id);
  if (index === -1) return null;
  db.inquiries[index] = { ...db.inquiries[index], ...data };
  writeDB(db);
  return db.inquiries[index];
};

export const updateInquiryStatus = async (id: string, status: Inquiry["status"]): Promise<Inquiry | null> => {
  return updateInquiry(id, { status });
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

const computeInvoiceTotals = (items: InvoiceItem[], discount = 0, taxPercent = 0) => {
  const subtotal = items.reduce((sum, item) => sum + Math.max(0, Math.round(item.qty)) * Math.max(0, Math.round(item.unitPrice)), 0);
  const safeDiscount = Math.max(0, Math.min(subtotal, Math.round(discount)));
  const afterDiscount = subtotal - safeDiscount;
  const taxAmount = Math.round((afterDiscount * Math.max(0, taxPercent)) / 100);
  const total = Math.max(0, afterDiscount + taxAmount);
  return { subtotal, discount: safeDiscount, total };
};

export const getInvoices = async (): Promise<Invoice[]> => {
  try {
    const rows = await prisma.invoice.findMany({
      orderBy: { createdAt: "desc" },
    });
    if (rows && rows.length > 0) {
      return rows.map((inv) => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        inquiryId: inv.inquiryId || undefined,
        clientName: inv.clientName,
        clientEmail: inv.clientEmail,
        clientWhatsapp: inv.clientWhatsapp,
        clientAddress: inv.clientAddress || "",
        serviceName: inv.serviceName,
        eventDate: inv.eventDate || "",
        issueDate: inv.issueDate,
        dueDate: inv.dueDate,
        items: Array.isArray(inv.items) ? (inv.items as unknown as InvoiceItem[]) : [],
        subtotal: inv.subtotal,
        discount: inv.discount,
        taxPercent: inv.taxPercent,
        total: inv.total,
        paidAmount: inv.paidAmount,
        status: inv.status as InvoiceStatus,
        paymentMethod: inv.paymentMethod || "",
        notes: inv.notes || "",
        design: (inv.design as unknown as InvoiceDesignConfig) || undefined,
        createdAt: inv.createdAt.toISOString(),
      }));
    }
  } catch (err) {
    console.warn("Prisma getInvoices fallback to JSON store:", (err as Error).message);
  }
  return readDB().invoices || [];
};

export const getNextInvoiceNumber = async (
  issueDate?: string
): Promise<string> => {
  const existing = await getInvoices();
  return generateInvoiceRefNumber(
    existing.map((inv) => inv.invoiceNumber),
    issueDate
  );
};

const buildPrismaInvoiceFields = (inv: Invoice, includeDesign: boolean) => ({
  invoiceNumber: inv.invoiceNumber,
  inquiryId: inv.inquiryId || null,
  clientName: inv.clientName,
  clientEmail: inv.clientEmail || "",
  clientWhatsapp: inv.clientWhatsapp || "",
  clientAddress: inv.clientAddress || "",
  serviceName: inv.serviceName,
  eventDate: inv.eventDate || "",
  issueDate: inv.issueDate,
  dueDate: inv.dueDate,
  items: inv.items as unknown as object,
  subtotal: inv.subtotal,
  discount: inv.discount,
  taxPercent: inv.taxPercent,
  total: inv.total,
  paidAmount: inv.paidAmount,
  status: inv.status,
  paymentMethod: inv.paymentMethod || "",
  notes: inv.notes || "",
  ...(includeDesign && inv.design !== undefined
    ? { design: inv.design as unknown as object }
    : {}),
});

const isPostgresReachable = async (): Promise<boolean> => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
};

export const createInvoice = async (
  data: Omit<Invoice, "id" | "invoiceNumber" | "subtotal" | "total" | "createdAt"> & { invoiceNumber?: string }
): Promise<Invoice> => {
  const newId = `inv-${Date.now()}`;
  const nowIso = new Date().toISOString();
  const invoiceNumber =
    data.invoiceNumber?.trim() || (await getNextInvoiceNumber(data.issueDate));
  const { subtotal, discount, total } = computeInvoiceTotals(data.items, data.discount || 0, data.taxPercent || 0);
  const paidAmount = Math.max(0, Math.round(data.paidAmount || 0));

  let status: InvoiceStatus = data.status || "draft";
  if (paidAmount >= total && total > 0) status = "paid";
  else if (paidAmount > 0 && status === "draft") status = "partial_paid";

  const newInvoice: Invoice = {
    ...data,
    id: newId,
    invoiceNumber,
    subtotal,
    discount,
    taxPercent: Math.max(0, Math.round(data.taxPercent || 0)),
    total,
    paidAmount,
    status,
    createdAt: nowIso,
  };

  try {
    await prisma.invoice.create({
      data: {
        id: newId,
        ...buildPrismaInvoiceFields(newInvoice, true),
      },
    });
  } catch (err) {
    const msg = (err as Error).message || "";
    const code = (err as { code?: string }).code;

    // If stale Prisma Client or un-migrated table lacks `design`, retry without `design`
    if (msg.includes("design") || msg.includes("Unknown argument")) {
      try {
        await prisma.invoice.create({
          data: {
            id: newId,
            ...buildPrismaInvoiceFields(newInvoice, false),
          },
        });
      } catch (retryErr) {
        const retryMsg = (retryErr as Error).message || "";
        const retryCode = (retryErr as { code?: string }).code;
        if (retryCode === "P2002") {
          throw new Error(
            `Nomor referensi invoice "${invoiceNumber}" sudah digunakan. Silakan klik Auto No. Referensi.`
          );
        }
        if (await isPostgresReachable()) {
          throw new Error(`Gagal menyimpan invoice ke database: ${retryMsg}`);
        }
        console.warn("Prisma createInvoice retry fallback to JSON store:", retryMsg);
      }
    } else if (code === "P2002") {
      throw new Error(
        `Nomor referensi invoice "${invoiceNumber}" sudah digunakan. Silakan klik Auto No. Referensi.`
      );
    } else if (await isPostgresReachable()) {
      throw new Error(`Gagal menyimpan invoice ke database: ${msg}`);
    } else {
      console.warn("Prisma createInvoice fallback to JSON store:", msg);
    }
  }

  const db = readDB();
  db.invoices = db.invoices || [];
  db.invoices.unshift(newInvoice);
  writeDB(db);

  // Sync CRM stage to quoted/confirmed when linked to an inquiry
  if (data.inquiryId) {
    const crmStage: Inquiry["status"] = status === "paid" || status === "partial_paid" ? "confirmed" : "quoted";
    await updateInquiry(data.inquiryId, {
      status: crmStage,
      estimatedValue: total,
    }).catch(() => {});
  }

  return newInvoice;
};

export const updateInvoice = async (
  id: string,
  data: Partial<Omit<Invoice, "id" | "createdAt">>
): Promise<Invoice | null> => {
  const existingList = await getInvoices();
  const current = existingList.find((inv) => inv.id === id);
  if (!current) return null;

  const items = data.items || current.items;
  const discountInput = data.discount !== undefined ? data.discount : current.discount;
  const taxPercentInput = data.taxPercent !== undefined ? data.taxPercent : current.taxPercent;
  const { subtotal, discount, total } = computeInvoiceTotals(items, discountInput, taxPercentInput);
  const paidAmount = data.paidAmount !== undefined ? Math.max(0, Math.round(data.paidAmount)) : current.paidAmount;

  let nextStatus: InvoiceStatus = data.status || current.status;
  if (data.paidAmount !== undefined && !data.status) {
    if (paidAmount >= total && total > 0) nextStatus = "paid";
    else if (paidAmount > 0) nextStatus = "partial_paid";
  }

  const updated: Invoice = {
    ...current,
    ...data,
    items,
    subtotal,
    discount,
    taxPercent: taxPercentInput,
    total,
    paidAmount,
    status: nextStatus,
  };

  try {
    await prisma.invoice.update({
      where: { id },
      data: buildPrismaInvoiceFields(updated, true),
    });
  } catch (err) {
    const msg = (err as Error).message || "";
    if (msg.includes("design") || msg.includes("Unknown argument")) {
      try {
        await prisma.invoice.update({
          where: { id },
          data: buildPrismaInvoiceFields(updated, false),
        });
      } catch (retryErr) {
        if (await isPostgresReachable()) {
          throw new Error(
            `Gagal memperbarui invoice di database: ${(retryErr as Error).message}`
          );
        }
      }
    } else if (await isPostgresReachable()) {
      throw new Error(`Gagal memperbarui invoice di database: ${msg}`);
    } else {
      console.warn("Prisma updateInvoice error:", msg);
    }
  }

  const db = readDB();
  db.invoices = db.invoices || [];
  const idx = db.invoices.findIndex((inv) => inv.id === id);
  if (idx !== -1) db.invoices[idx] = updated;
  else db.invoices.unshift(updated);
  writeDB(db);

  if (updated.inquiryId && (updated.status === "paid" || updated.status === "partial_paid")) {
    await updateInquiry(updated.inquiryId, {
      status: "confirmed",
      estimatedValue: updated.total,
    }).catch(() => {});
  }

  return updated;
};

export const deleteInvoice = async (id: string): Promise<boolean> => {
  try {
    await prisma.invoice.delete({
      where: { id },
    });
  } catch (err) {
    console.warn("Prisma deleteInvoice error:", (err as Error).message);
  }

  const db = readDB();
  db.invoices = db.invoices || [];
  const initLen = db.invoices.length;
  db.invoices = db.invoices.filter((inv) => inv.id !== id);
  if (db.invoices.length !== initLen) {
    writeDB(db);
    return true;
  }
  return false;
};

export interface ImportInvoicesResult {
  created: Invoice[];
  updated: Invoice[];
  skipped: { invoiceNumber: string; reason: string }[];
}

export const importInvoices = async (
  rows: (Omit<Invoice, "id" | "invoiceNumber" | "subtotal" | "total" | "createdAt"> & {
    invoiceNumber?: string;
  })[],
  duplicateMode: "skip" | "overwrite" = "skip"
): Promise<ImportInvoicesResult> => {
  const existingList = await getInvoices();
  const byNumber = new Map<string, Invoice>();
  for (const inv of existingList) {
    byNumber.set(inv.invoiceNumber.trim().toUpperCase(), inv);
  }

  const result: ImportInvoicesResult = { created: [], updated: [], skipped: [] };

  for (const row of rows) {
    const trimmedNum = row.invoiceNumber?.trim() || "";
    const existing = trimmedNum ? byNumber.get(trimmedNum.toUpperCase()) : undefined;

    if (existing) {
      if (duplicateMode === "overwrite") {
        const updated = await updateInvoice(existing.id, {
          ...row,
          invoiceNumber: existing.invoiceNumber,
        });
        if (updated) {
          result.updated.push(updated);
          byNumber.set(updated.invoiceNumber.trim().toUpperCase(), updated);
        }
      } else {
        result.skipped.push({
          invoiceNumber: trimmedNum,
          reason: "Nomor invoice sudah ada",
        });
      }
      continue;
    }

    const created = await createInvoice(row);
    result.created.push(created);
    byNumber.set(created.invoiceNumber.trim().toUpperCase(), created);
  }

  return result;
};

export const getJobs = async (): Promise<StudioJob[]> => {
  try {
    const rows = await prisma.studioJob.findMany({
      orderBy: [{ eventDate: "asc" }, { startTime: "asc" }, { createdAt: "desc" }],
    });
    if (rows && rows.length > 0) {
      return rows.map((j) => ({
        id: j.id,
        title: j.title,
        clientName: j.clientName,
        clientWhatsapp: j.clientWhatsapp || "",
        inquiryId: j.inquiryId || undefined,
        invoiceId: j.invoiceId || undefined,
        category: (j.category as JobCategory) || "Shooting",
        eventDate: j.eventDate,
        startTime: j.startTime || "09:00",
        endTime: j.endTime || "17:00",
        deadline: j.deadline || "",
        location: j.location || "",
        stage: (j.stage as JobStage) || "todo",
        priority: (j.priority as JobPriority) || "medium",
        assignee: j.assignee || "Tim Delapan Belas",
        deliverableUrl: j.deliverableUrl || "",
        notes: j.notes || "",
        checklist: Array.isArray(j.checklist) ? (j.checklist as unknown as JobChecklistItem[]) : [],
        order: j.order ?? 0,
        createdAt: j.createdAt.toISOString(),
      }));
    }
  } catch (err) {
    console.warn("Prisma getJobs fallback to JSON store:", (err as Error).message);
  }
  return readDB().jobs || [];
};

export const createJob = async (
  data: Omit<StudioJob, "id" | "createdAt">
): Promise<StudioJob> => {
  const newId = `job-${Date.now()}`;
  const nowIso = new Date().toISOString();
  const newJob: StudioJob = {
    ...data,
    id: newId,
    checklist: data.checklist || [],
    createdAt: nowIso,
  };

  try {
    await prisma.studioJob.create({
      data: {
        id: newId,
        title: data.title,
        clientName: data.clientName,
        clientWhatsapp: data.clientWhatsapp || "",
        inquiryId: data.inquiryId || null,
        invoiceId: data.invoiceId || null,
        category: data.category || "Shooting",
        eventDate: data.eventDate,
        startTime: data.startTime || "09:00",
        endTime: data.endTime || "17:00",
        deadline: data.deadline || "",
        location: data.location || "",
        stage: data.stage || "todo",
        priority: data.priority || "medium",
        assignee: data.assignee || "Tim Delapan Belas",
        deliverableUrl: data.deliverableUrl || "",
        notes: data.notes || "",
        checklist: (data.checklist || []) as unknown as object,
        order: data.order ?? 0,
      },
    });
  } catch (err) {
    console.warn("Prisma createJob error:", (err as Error).message);
  }

  const db = readDB();
  db.jobs = db.jobs || [];
  db.jobs.unshift(newJob);
  writeDB(db);
  return newJob;
};

export const updateJob = async (
  id: string,
  data: Partial<Omit<StudioJob, "id" | "createdAt">>
): Promise<StudioJob | null> => {
  try {
    await prisma.studioJob.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.clientName !== undefined && { clientName: data.clientName }),
        ...(data.clientWhatsapp !== undefined && { clientWhatsapp: data.clientWhatsapp }),
        ...(data.inquiryId !== undefined && { inquiryId: data.inquiryId || null }),
        ...(data.invoiceId !== undefined && { invoiceId: data.invoiceId || null }),
        ...(data.category !== undefined && { category: data.category }),
        ...(data.eventDate !== undefined && { eventDate: data.eventDate }),
        ...(data.startTime !== undefined && { startTime: data.startTime }),
        ...(data.endTime !== undefined && { endTime: data.endTime }),
        ...(data.deadline !== undefined && { deadline: data.deadline }),
        ...(data.location !== undefined && { location: data.location }),
        ...(data.stage !== undefined && { stage: data.stage }),
        ...(data.priority !== undefined && { priority: data.priority }),
        ...(data.assignee !== undefined && { assignee: data.assignee }),
        ...(data.deliverableUrl !== undefined && { deliverableUrl: data.deliverableUrl }),
        ...(data.notes !== undefined && { notes: data.notes }),
        ...(data.checklist !== undefined && { checklist: data.checklist as unknown as object }),
        ...(data.order !== undefined && { order: data.order }),
      },
    });
  } catch (err) {
    console.warn("Prisma updateJob error:", (err as Error).message);
  }

  const db = readDB();
  db.jobs = db.jobs || [];
  const idx = db.jobs.findIndex((j) => j.id === id);
  if (idx === -1) return null;
  db.jobs[idx] = { ...db.jobs[idx], ...data };
  writeDB(db);
  return db.jobs[idx];
};

export const deleteJob = async (id: string): Promise<boolean> => {
  try {
    await prisma.studioJob.delete({
      where: { id },
    });
  } catch (err) {
    console.warn("Prisma deleteJob error:", (err as Error).message);
  }

  const db = readDB();
  db.jobs = db.jobs || [];
  const initLen = db.jobs.length;
  db.jobs = db.jobs.filter((j) => j.id !== id);
  if (db.jobs.length !== initLen) {
    writeDB(db);
    return true;
  }
  return false;
};

export const getSocialPosts = async (): Promise<SocialPost[]> => {
  try {
    const rows = await prisma.socialPost.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });
    if (rows && rows.length > 0) {
      return rows.map((p) => ({
        id: p.id,
        title: p.title,
        format: (p.format as SocialPostFormat) || "4:5",
        templateType: (p.templateType as SocialTemplateType) || "title-olive",
        status: (p.status as SocialPostStatus) || "draft",
        scheduledDate: p.scheduledDate || "",
        caption: p.caption || "",
        hashtags: p.hashtags || "",
        slides: Array.isArray(p.slides) ? (p.slides as unknown as SocialSlide[]) : [],
        thumbnailUrl: p.thumbnailUrl || "",
        order: p.order ?? 0,
        createdAt: p.createdAt.toISOString(),
      }));
    }
  } catch (err) {
    console.warn("Prisma getSocialPosts fallback to JSON store:", (err as Error).message);
  }
  return readDB().socialPosts || [];
};

export const createSocialPost = async (
  data: Omit<SocialPost, "id" | "createdAt">
): Promise<SocialPost> => {
  const newId = `soc-${Date.now()}`;
  const nowIso = new Date().toISOString();
  const newPost: SocialPost = {
    ...data,
    id: newId,
    createdAt: nowIso,
  };

  try {
    await prisma.socialPost.create({
      data: {
        id: newId,
        title: data.title,
        format: data.format || "4:5",
        templateType: data.templateType || "title-olive",
        status: data.status || "draft",
        scheduledDate: data.scheduledDate || "",
        caption: data.caption || "",
        hashtags: data.hashtags || "",
        slides: (data.slides || []) as unknown as object,
        thumbnailUrl: data.thumbnailUrl || "",
        order: data.order ?? 0,
      },
    });
  } catch (err) {
    console.warn("Prisma createSocialPost error:", (err as Error).message);
  }

  const db = readDB();
  db.socialPosts = db.socialPosts || [];
  db.socialPosts.unshift(newPost);
  writeDB(db);
  return newPost;
};

export const updateSocialPost = async (
  id: string,
  data: Partial<Omit<SocialPost, "id" | "createdAt">>
): Promise<SocialPost | null> => {
  try {
    await prisma.socialPost.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.format !== undefined && { format: data.format }),
        ...(data.templateType !== undefined && { templateType: data.templateType }),
        ...(data.status !== undefined && { status: data.status }),
        ...(data.scheduledDate !== undefined && { scheduledDate: data.scheduledDate }),
        ...(data.caption !== undefined && { caption: data.caption }),
        ...(data.hashtags !== undefined && { hashtags: data.hashtags }),
        ...(data.slides !== undefined && { slides: data.slides as unknown as object }),
        ...(data.thumbnailUrl !== undefined && { thumbnailUrl: data.thumbnailUrl }),
        ...(data.order !== undefined && { order: data.order }),
      },
    });
  } catch (err) {
    console.warn("Prisma updateSocialPost error:", (err as Error).message);
  }

  const db = readDB();
  db.socialPosts = db.socialPosts || [];
  const idx = db.socialPosts.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  db.socialPosts[idx] = { ...db.socialPosts[idx], ...data };
  writeDB(db);
  return db.socialPosts[idx];
};

export const deleteSocialPost = async (id: string): Promise<boolean> => {
  try {
    await prisma.socialPost.delete({ where: { id } });
  } catch (err) {
    console.warn("Prisma deleteSocialPost error:", (err as Error).message);
  }

  const db = readDB();
  db.socialPosts = db.socialPosts || [];
  const initLen = db.socialPosts.length;
  db.socialPosts = db.socialPosts.filter((p) => p.id !== id);
  if (db.socialPosts.length !== initLen) {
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
        bankName: dbSettings.bankName || defaultSettings.bankName,
        bankAccountNumber: dbSettings.bankAccountNumber || "",
        bankAccountHolder: dbSettings.bankAccountHolder || defaultSettings.bankAccountHolder,
        invoiceTerms: dbSettings.invoiceTerms || defaultSettings.invoiceTerms,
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
        ...(data.bankName !== undefined && { bankName: data.bankName }),
        ...(data.bankAccountNumber !== undefined && { bankAccountNumber: data.bankAccountNumber }),
        ...(data.bankAccountHolder !== undefined && { bankAccountHolder: data.bankAccountHolder }),
        ...(data.invoiceTerms !== undefined && { invoiceTerms: data.invoiceTerms }),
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
        bankName: data.bankName || "BCA",
        bankAccountNumber: data.bankAccountNumber || "",
        bankAccountHolder: data.bankAccountHolder || "Delapan Belas Studio",
        invoiceTerms: data.invoiceTerms || defaultSettings.invoiceTerms || "",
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
