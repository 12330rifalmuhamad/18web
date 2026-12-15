const { PrismaClient } = require("@prisma/client");
const fs = require("fs");
const path = require("path");

const prisma = new PrismaClient();

async function main() {
  console.log("Starting Delapan Belas database seed...");

  const dbPath = path.join(__dirname, "../data/db.json");
  if (!fs.existsSync(dbPath)) {
    console.error("db.json not found at:", dbPath);
    return;
  }

  const raw = fs.readFileSync(dbPath, "utf-8");
  const data = JSON.parse(raw);

  // 1. Seed Categories
  console.log("Seeding categories...");
  for (const cat of data.categories || []) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description || "",
      },
      create: {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description || "",
      },
    });
  }

  // 2. Seed Projects & Gallery Images
  console.log("Seeding projects & images...");
  // Clean up legacy/replaced projects & slides/scatter items before seeding cleanly
  await prisma.galleryImage.deleteMany();
  await prisma.project.deleteMany({
    where: {
      slug: {
        in: [
          "whispers-of-eternity",
          "aura-of-youth-unsika",
          "nisa-fathir-prewedding",
          "navahamsa-celebration",
          "nocturne-solitude",
          "quiet-monologue",
          "aura-of-triumph-unsika",
          "emerald-vows-sacred-details",
          "crimson-heritage-graduation",
        ],
      },
    },
  });

  for (const proj of data.projects || []) {
    const createdProj = await prisma.project.upsert({
      where: { id: proj.id },
      update: {
        slug: proj.slug,
        title: proj.title,
        subtitle: proj.subtitle || "",
        category: proj.category,
        date: proj.date,
        location: proj.location,
        client: proj.client || "",
        featured: Boolean(proj.featured),
        aspectRatio: proj.aspectRatio || "portrait",
        coverImage: proj.coverImage,
        description: proj.description,
        story: proj.story || "",
        tags: proj.tags || [],
      },
      create: {
        id: proj.id,
        slug: proj.slug,
        title: proj.title,
        subtitle: proj.subtitle || "",
        category: proj.category,
        date: proj.date,
        location: proj.location,
        client: proj.client || "",
        featured: Boolean(proj.featured),
        aspectRatio: proj.aspectRatio || "portrait",
        coverImage: proj.coverImage,
        description: proj.description,
        story: proj.story || "",
        tags: proj.tags || [],
      },
    });

    if (proj.images && Array.isArray(proj.images)) {
      for (let i = 0; i < proj.images.length; i++) {
        const img = proj.images[i];
        await prisma.galleryImage.upsert({
          where: { id: img.id },
          update: {
            url: img.url,
            caption: img.caption || "",
            aspect: img.aspect || "portrait",
            featuredInEditorial: Boolean(img.featuredInEditorial),
            order: i,
          },
          create: {
            id: img.id,
            url: img.url,
            caption: img.caption || "",
            aspect: img.aspect || "portrait",
            featuredInEditorial: Boolean(img.featuredInEditorial),
            order: i,
            projectId: createdProj.id,
          },
        });
      }
    }
  }

  // 3. Seed Services
  console.log("Seeding services...");
  for (const srv of data.services || []) {
    await prisma.service.upsert({
      where: { id: srv.id },
      update: {
        name: srv.name,
        tagline: srv.tagline || "",
        description: srv.description || "",
        price: srv.price || "",
        deliverables: srv.deliverables || [],
        image: srv.image,
        categoryRef: srv.categoryRef || "wedding",
      },
      create: {
        id: srv.id,
        name: srv.name,
        tagline: srv.tagline || "",
        description: srv.description || "",
        price: srv.price || "",
        deliverables: srv.deliverables || [],
        image: srv.image,
        categoryRef: srv.categoryRef || "wedding",
      },
    });
  }

  // 4. Seed Inquiries
  console.log("Seeding inquiries...");
  for (const inq of data.inquiries || []) {
    await prisma.inquiry.upsert({
      where: { id: inq.id },
      update: {
        name: inq.name,
        email: inq.email,
        whatsapp: inq.whatsapp,
        service: inq.service,
        eventDate: inq.eventDate,
        eventLocation: inq.eventLocation,
        budget: inq.budget,
        message: inq.message,
        status: inq.status || "new",
      },
      create: {
        id: inq.id,
        name: inq.name,
        email: inq.email,
        whatsapp: inq.whatsapp,
        service: inq.service,
        eventDate: inq.eventDate,
        eventLocation: inq.eventLocation,
        budget: inq.budget,
        message: inq.message,
        status: inq.status || "new",
      },
    });
  }

  // 5. Seed WebsiteSettings
  if (data.settings) {
    console.log("Seeding website settings...");
    const s = data.settings;
    await prisma.websiteSettings.upsert({
      where: { id: "settings-1" },
      update: {
        studioName: s.studioName || "DELAPAN BELAS.",
        monogram: s.monogram || "DB",
        domain: s.domain || "delapanbelas.pro",
        logoUrl: s.logoUrl,
        tagline: s.tagline || "",
        subTagline: s.subTagline || "",
        heroHeadline: s.heroHeadline || "Capturing Moments, Creating Stories.",
        heroSubtitle: s.heroSubtitle || "",
        heroCtaText: s.heroCtaText || "Explore Portfolio",
        heroAutoplayInterval: s.heroAutoplayInterval || 6,
        scatterHeadline: s.scatterHeadline || "The Scattered Archive",
        scatterSubtitle: s.scatterSubtitle || "",
        bioShort: s.bioShort || "",
        bioLong: s.bioLong || "",
        philosophy: s.philosophy || "",
        approach: s.approach || "",
        founderName: s.founderName || "Delapan Belas Creative Team",
        founderImage: s.founderImage || "",
        whatsappNumber: s.whatsappNumber || "",
        contactEmail: s.contactEmail || "",
        instagramHandle: s.instagramHandle || "",
        behanceUrl: s.behanceUrl || "",
        location: s.location || "Karawang, West Java, Indonesia",
        operatingHours: s.operatingHours || "",
        rightClickProtection: Boolean(s.rightClickProtection),
        enableCustomCursor: Boolean(s.enableCustomCursor ?? true),
        defaultTheme: s.defaultTheme || "light",
      },
      create: {
        id: "settings-1",
        studioName: s.studioName || "DELAPAN BELAS.",
        monogram: s.monogram || "DB",
        domain: s.domain || "delapanbelas.pro",
        logoUrl: s.logoUrl,
        tagline: s.tagline || "",
        subTagline: s.subTagline || "",
        heroHeadline: s.heroHeadline || "Capturing Moments, Creating Stories.",
        heroSubtitle: s.heroSubtitle || "",
        heroCtaText: s.heroCtaText || "Explore Portfolio",
        heroAutoplayInterval: s.heroAutoplayInterval || 6,
        scatterHeadline: s.scatterHeadline || "The Scattered Archive",
        scatterSubtitle: s.scatterSubtitle || "",
        bioShort: s.bioShort || "",
        bioLong: s.bioLong || "",
        philosophy: s.philosophy || "",
        approach: s.approach || "",
        founderName: s.founderName || "Delapan Belas Creative Team",
        founderImage: s.founderImage || "",
        whatsappNumber: s.whatsappNumber || "",
        contactEmail: s.contactEmail || "",
        instagramHandle: s.instagramHandle || "",
        behanceUrl: s.behanceUrl || "",
        location: s.location || "Karawang, West Java, Indonesia",
        operatingHours: s.operatingHours || "",
        rightClickProtection: Boolean(s.rightClickProtection),
        enableCustomCursor: Boolean(s.enableCustomCursor ?? true),
        defaultTheme: s.defaultTheme || "light",
      },
    });

    // 6. Seed HeroSlides
    if (s.heroSlides && Array.isArray(s.heroSlides)) {
      console.log("Seeding hero slides...");
      for (let i = 0; i < s.heroSlides.length; i++) {
        const slide = s.heroSlides[i];
        await prisma.heroSlide.upsert({
          where: { id: slide.id || `slide-${i + 1}` },
          update: {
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
          create: {
            id: slide.id || `slide-${i + 1}`,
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

    // 7. Seed ScatterItems
    if (s.scatterItems && Array.isArray(s.scatterItems)) {
      console.log("Seeding scatter items...");
      for (let i = 0; i < s.scatterItems.length; i++) {
        const item = s.scatterItems[i];
        await prisma.scatterItem.upsert({
          where: { id: item.id || `sc-${i + 1}` },
          update: {
            url: item.url,
            title: item.title,
            caption: item.caption || "",
            category: item.category,
            order: i,
          },
          create: {
            id: item.id || `sc-${i + 1}`,
            url: item.url,
            title: item.title,
            caption: item.caption || "",
            category: item.category,
            order: i,
          },
        });
      }
    }
  }

  // 7. Seed Default Admin User
  await prisma.adminUser.upsert({
    where: { email: "admin@delapanbelas.pro" },
    update: {},
    create: {
      email: "admin@delapanbelas.pro",
      password: "admin123", // In production should be hashed
      role: "ADMIN",
    },
  });

  console.log("Database seeded successfully with all Delapan Belas data!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
