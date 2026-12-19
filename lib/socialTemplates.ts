import {
  SocialLogoBadge,
  SocialPostFormat,
  SocialSlide,
  SocialTemplateType,
} from "./types";

export const IG_BRAND_COLORS = [
  { name: "Olive Feed", hex: "#475A34" },
  { name: "Forest Studio", hex: "#005343" },
  { name: "Off-White", hex: "#F4F4F1" },
  { name: "Putih Bersih", hex: "#FFFFFF" },
  { name: "Charcoal Noir", hex: "#141414" },
  { name: "Warm Sand", hex: "#D6CFC2" },
];

export const IG_HASHTAG_PRESETS: { label: string; tags: string }[] = [
  {
    label: "Wisuda UNSIKA / UBP",
    tags: "#wisudakarawang #wisudaunsika #graduationkarawang #unsika #ubpkarawang #delapanbelasproject",
  },
  {
    label: "Wedding & Prewedding",
    tags: "#weddingkarawang #preweddingkarawang #weddingphotography #bridestory #delapanbelasproject",
  },
  {
    label: "Corporate / Event",
    tags: "#eventdocumentation #teamBuilding #corporateevent #karawang #delapanbelasproject",
  },
];

export const FORMAT_DIMENSIONS: Record<
  SocialPostFormat,
  { width: number; height: number; label: string; ratioCss: string }
> = {
  "4:5": {
    width: 1080,
    height: 1350,
    label: "IG Feed Portrait (4:5 • 1080×1350)",
    ratioCss: "4 / 5",
  },
  "1:1": {
    width: 1080,
    height: 1080,
    label: "IG Square (1:1 • 1080×1080)",
    ratioCss: "1 / 1",
  },
  "9:16": {
    width: 1080,
    height: 1920,
    label: "IG Story / Reels Cover (9:16 • 1080×1920)",
    ratioCss: "9 / 16",
  },
};

export type SocialTemplateCategory = "all" | "cover" | "collage" | "editorial";

export const TEMPLATE_CATEGORY_TABS: {
  id: SocialTemplateCategory;
  label: string;
}[] = [
  { id: "all", label: "Semua" },
  { id: "cover", label: "Cover & Judul" },
  { id: "collage", label: "Kolase Grid" },
  { id: "editorial", label: "Editorial & Frame" },
];

export const TEMPLATE_CARDS: {
  id: SocialTemplateType;
  category: Exclude<SocialTemplateCategory, "all">;
  slotCount: number;
  name: string;
  desc: string;
  previewBg: string;
  previewFg: string;
}[] = [
  {
    id: "title-olive",
    category: "cover",
    slotCount: 0,
    name: "Cover Hijau Teks Putih",
    desc: "Pola utama feed Delapan Belas: latar olive + tipografi bold rapat + logo kanan bawah.",
    previewBg: "#475A34",
    previewFg: "#FFFFFF",
  },
  {
    id: "title-white",
    category: "cover",
    slotCount: 0,
    name: "Cover Putih Teks Hijau",
    desc: "Pasangan selang-seling cover hijau: latar off-white + judul hijau bold.",
    previewBg: "#F4F4F1",
    previewFg: "#475A34",
  },
  {
    id: "title-dark",
    category: "cover",
    slotCount: 0,
    name: "Cover Noir Teks Putih",
    desc: "Nuansa gelap premium untuk wedding/fashion dengan label arsip tipis di atas.",
    previewBg: "#141414",
    previewFg: "#FFFFFF",
  },
  {
    id: "photo-title-bottom",
    category: "cover",
    slotCount: 1,
    name: "Full Foto + Judul Bawah",
    desc: "Foto penuh dengan label arsip olive dan judul blok gelap di bagian bawah.",
    previewBg: "#141414",
    previewFg: "#FFFFFF",
  },
  {
    id: "photo-title-center",
    category: "cover",
    slotCount: 1,
    name: "Cover Editorial Serif",
    desc: "Foto atas dengan bingkai off-white dan judul serif elegan di bagian bawah.",
    previewBg: "#F4F4F1",
    previewFg: "#141414",
  },
  {
    id: "collage-3x3",
    category: "collage",
    slotCount: 9,
    name: "Kolase Grid 3×3 (9 Foto)",
    desc: "9 foto showcase wisuda/event tersusun rapi dengan pemisah putih tipis.",
    previewBg: "#FFFFFF",
    previewFg: "#475A34",
  },
  {
    id: "collage-2x3",
    category: "collage",
    slotCount: 6,
    name: "Kolase Grid 2×3 (6 Foto)",
    desc: "6 foto portrait 2 kolom × 3 baris dengan jarak putih bersih.",
    previewBg: "#FFFFFF",
    previewFg: "#475A34",
  },
  {
    id: "collage-2x2",
    category: "collage",
    slotCount: 4,
    name: "Kolase Grid 2×2 (4 Foto)",
    desc: "4 foto highlight simetris berukuran besar khas showcase sesi.",
    previewBg: "#FFFFFF",
    previewFg: "#141414",
  },
  {
    id: "collage-1-2",
    category: "collage",
    slotCount: 3,
    name: "1 Besar + 2 Detail (3 Foto)",
    desc: "1 foto utama tinggi di kiri + 2 foto detail bertumpuk di kanan.",
    previewBg: "#FFFFFF",
    previewFg: "#141414",
  },
  {
    id: "collage-top-bottom2",
    category: "collage",
    slotCount: 3,
    name: "1 Lebar Atas + 2 Bawah",
    desc: "1 foto lanskap lebar di atas dan 2 portrait sejajar di bawah.",
    previewBg: "#FFFFFF",
    previewFg: "#141414",
  },
  {
    id: "collage-1-3",
    category: "collage",
    slotCount: 4,
    name: "1 Hero + 3 Strip Bawah",
    desc: "1 foto hero dominan di atas dan 3 strip detail sejajar di bawah.",
    previewBg: "#FFFFFF",
    previewFg: "#141414",
  },
  {
    id: "collage-filmstrip",
    category: "collage",
    slotCount: 3,
    name: "Film Strip 3 Baris (35mm)",
    desc: "3 frame horizontal di atas latar noir dengan keterangan arsip 35mm.",
    previewBg: "#141414",
    previewFg: "#D6CFC2",
  },
  {
    id: "dual-layered",
    category: "editorial",
    slotCount: 2,
    name: "Dual Foto Bertumpuk",
    desc: "2 foto editorial bertumpuk asimetris di atas kanvas putih bersih.",
    previewBg: "#FFFFFF",
    previewFg: "#141414",
  },
  {
    id: "split-vertical",
    category: "editorial",
    slotCount: 2,
    name: "Split 2 Foto Kiri–Kanan",
    desc: "2 foto portrait berdampingan 50:50 cocok untuk perbandingan momen.",
    previewBg: "#FFFFFF",
    previewFg: "#141414",
  },
  {
    id: "polaroid-caption",
    category: "editorial",
    slotCount: 1,
    name: "Polaroid + Caption Bawah",
    desc: "Bingkai ala cetak foto dengan nama pasangan/klien & tanggal di bawah.",
    previewBg: "#F4F4F1",
    previewFg: "#141414",
  },
  {
    id: "magazine-duo",
    category: "editorial",
    slotCount: 1,
    name: "Majalah Editorial (Foto + Teks)",
    desc: "Tata letak majalah: 1 foto tinggi di kanan & kolom teks cerita di kiri.",
    previewBg: "#F4F4F1",
    previewFg: "#141414",
  },
  {
    id: "framed-single",
    category: "editorial",
    slotCount: 1,
    name: "Foto Tunggal Frame Putih",
    desc: "1 foto utama dengan bingkai galeri putih luas khas editorial.",
    previewBg: "#FFFFFF",
    previewFg: "#141414",
  },
  {
    id: "full-bleed",
    category: "editorial",
    slotCount: 1,
    name: "Full Bleed + Logo Brand",
    desc: "Foto penuh tanpa tepi putih disertai logo watermark Delapan Belas.",
    previewBg: "#141414",
    previewFg: "#FFFFFF",
  },
  {
    id: "blank",
    category: "editorial",
    slotCount: 1,
    name: "Kanvas Kosong Bebas",
    desc: "Mulai desain bebas dari awal dengan foto & text box custom.",
    previewBg: "#F4F4F1",
    previewFg: "#141414",
  },
];

export function getLogoToneHex(tone: SocialLogoBadge["tone"]): string {
  if (tone === "white") return "#FFFFFF";
  if (tone === "olive") return "#475A34";
  if (tone === "forest") return "#005343";
  return "#141414";
}

function buildGridSlots(
  rows: number,
  cols: number,
  marginX: number,
  marginY: number,
  gapX: number,
  gapY: number,
  photoUrls: string[],
  uid: () => string
) {
  const slots = [];
  const cellW = (100 - marginX * 2 - gapX * (cols - 1)) / cols;
  const cellH = (100 - marginY * 2 - gapY * (rows - 1)) / rows;
  let idx = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      slots.push({
        id: `slot-${uid()}-${idx}`,
        x: Number((marginX + col * (cellW + gapX)).toFixed(2)),
        y: Number((marginY + row * (cellH + gapY)).toFixed(2)),
        width: Number(cellW.toFixed(2)),
        height: Number(cellH.toFixed(2)),
        url: photoUrls[idx] || "",
        objectPosX: 50,
        objectPosY: 40,
        zoom: 1,
        borderRadius: 0,
        shadow: false,
      });
      idx++;
    }
  }
  return slots;
}

export function createSlideFromTemplate(
  templateType: SocialTemplateType,
  photoUrls: string[] = []
): SocialSlide {
  const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const pick = (i: number) => photoUrls[i] || "";

  if (templateType === "title-olive" || templateType === "title-white") {
    const isOlive = templateType === "title-olive";
    return {
      id: `slide-${uid()}`,
      bgColor: isOlive ? "#475A34" : "#F4F4F1",
      slots: [],
      texts: [
        {
          id: `txt-${uid()}`,
          x: 2,
          y: 26,
          width: 96,
          text: isOlive ? "GRADUATION\nUNSIKA\nNUR" : "GRADUATION\nUNSIKA\nNADILA",
          fontFamily: "sans",
          fontSize: 132,
          lineHeight: 0.86,
          letterSpacing: -0.05,
          bold: true,
          uppercase: true,
          align: "left",
          color: isOlive ? "#FFFFFF" : "#475A34",
        },
      ],
      logo: {
        show: true,
        x: 73,
        y: 83,
        width: 23,
        tone: isOlive ? "white" : "olive",
      },
    };
  }

  if (templateType === "title-dark") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#141414",
      slots: [],
      texts: [
        {
          id: `txt-eyebrow-${uid()}`,
          x: 5,
          y: 16,
          width: 90,
          text: "THE SCATTERED ARCHIVE • SERIES 2026",
          fontFamily: "mono",
          fontSize: 28,
          lineHeight: 1.1,
          letterSpacing: 0.08,
          bold: false,
          uppercase: true,
          align: "left",
          color: "#D6CFC2",
        },
        {
          id: `txt-main-${uid()}`,
          x: 5,
          y: 23,
          width: 90,
          text: "THE INTIMATE\nWEDDING OF\nARYA & RINA",
          fontFamily: "sans",
          fontSize: 112,
          lineHeight: 0.88,
          letterSpacing: -0.04,
          bold: true,
          uppercase: true,
          align: "left",
          color: "#FFFFFF",
        },
      ],
      logo: {
        show: true,
        x: 72,
        y: 83,
        width: 23,
        tone: "white",
      },
    };
  }

  if (templateType === "photo-title-bottom") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#141414",
      slots: [
        {
          id: `slot-hero-${uid()}`,
          x: 0,
          y: 0,
          width: 100,
          height: 100,
          url: pick(0),
          objectPosX: 50,
          objectPosY: 35,
          zoom: 1,
          borderRadius: 0,
          shadow: false,
        },
      ],
      texts: [
        {
          id: `txt-tag-${uid()}`,
          x: 6,
          y: 6,
          width: 38,
          text: "GRADUATION SESSION",
          fontFamily: "mono",
          fontSize: 26,
          lineHeight: 1,
          letterSpacing: 0.06,
          bold: true,
          uppercase: true,
          align: "center",
          color: "#FFFFFF",
          bgColor: "#475A34",
        },
        {
          id: `txt-headline-${uid()}`,
          x: 6,
          y: 74,
          width: 65,
          text: "GRADUATION\nUNSIKA • 2026",
          fontFamily: "sans",
          fontSize: 66,
          lineHeight: 0.92,
          letterSpacing: -0.03,
          bold: true,
          uppercase: true,
          align: "left",
          color: "#FFFFFF",
          bgColor: "rgba(20,20,20,0.78)",
        },
      ],
      logo: {
        show: true,
        x: 74,
        y: 84,
        width: 21,
        tone: "white",
      },
    };
  }

  if (templateType === "photo-title-center") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#F4F4F1",
      slots: [
        {
          id: `slot-top-${uid()}`,
          x: 5,
          y: 5,
          width: 90,
          height: 66,
          url: pick(0),
          objectPosX: 50,
          objectPosY: 35,
          zoom: 1,
          borderRadius: 0,
          shadow: false,
        },
      ],
      texts: [
        {
          id: `txt-serif-${uid()}`,
          x: 6,
          y: 75,
          width: 88,
          text: "A Quiet Afternoon Story",
          fontFamily: "serif",
          fontSize: 72,
          lineHeight: 1,
          letterSpacing: -0.02,
          bold: false,
          italic: true,
          uppercase: false,
          align: "center",
          color: "#141414",
        },
        {
          id: `txt-sub-${uid()}`,
          x: 6,
          y: 84,
          width: 88,
          text: "PREWEDDING SESSION • KARAWANG",
          fontFamily: "mono",
          fontSize: 24,
          lineHeight: 1.2,
          letterSpacing: 0.08,
          bold: false,
          uppercase: true,
          align: "center",
          color: "#475A34",
        },
      ],
      logo: {
        show: true,
        x: 76,
        y: 90,
        width: 18,
        tone: "olive",
      },
    };
  }

  if (templateType === "collage-3x3") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#FFFFFF",
      slots: buildGridSlots(3, 3, 1.4, 1.4, 1.3, 1.2, photoUrls, uid),
      texts: [],
      logo: { show: false, x: 74, y: 84, width: 20, tone: "white" },
    };
  }

  if (templateType === "collage-2x3") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#FFFFFF",
      slots: buildGridSlots(3, 2, 1.6, 1.6, 1.4, 1.3, photoUrls, uid),
      texts: [],
      logo: { show: false, x: 74, y: 84, width: 20, tone: "white" },
    };
  }

  if (templateType === "collage-2x2") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#FFFFFF",
      slots: buildGridSlots(2, 2, 1.8, 1.8, 1.5, 1.4, photoUrls, uid),
      texts: [],
      logo: { show: true, x: 74, y: 86, width: 20, tone: "white" },
    };
  }

  if (templateType === "collage-1-2") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#FFFFFF",
      slots: [
        {
          id: `slot-left-${uid()}`,
          x: 1.6,
          y: 1.6,
          width: 57,
          height: 96.8,
          url: pick(0),
          objectPosX: 50,
          objectPosY: 38,
          zoom: 1,
          borderRadius: 0,
          shadow: false,
        },
        {
          id: `slot-rt-${uid()}`,
          x: 60.1,
          y: 1.6,
          width: 38.3,
          height: 47.6,
          url: pick(1) || pick(0),
          objectPosX: 50,
          objectPosY: 40,
          zoom: 1,
          borderRadius: 0,
          shadow: false,
        },
        {
          id: `slot-rb-${uid()}`,
          x: 60.1,
          y: 50.8,
          width: 38.3,
          height: 47.6,
          url: pick(2) || pick(0),
          objectPosX: 50,
          objectPosY: 40,
          zoom: 1,
          borderRadius: 0,
          shadow: false,
        },
      ],
      texts: [],
      logo: { show: false, x: 74, y: 85, width: 20, tone: "white" },
    };
  }

  if (templateType === "collage-top-bottom2") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#FFFFFF",
      slots: [
        {
          id: `slot-top-${uid()}`,
          x: 1.6,
          y: 1.6,
          width: 96.8,
          height: 52,
          url: pick(0),
          objectPosX: 50,
          objectPosY: 40,
          zoom: 1,
          borderRadius: 0,
          shadow: false,
        },
        {
          id: `slot-bl-${uid()}`,
          x: 1.6,
          y: 55.1,
          width: 47.6,
          height: 43.3,
          url: pick(1) || pick(0),
          objectPosX: 50,
          objectPosY: 38,
          zoom: 1,
          borderRadius: 0,
          shadow: false,
        },
        {
          id: `slot-br-${uid()}`,
          x: 50.8,
          y: 55.1,
          width: 47.6,
          height: 43.3,
          url: pick(2) || pick(0),
          objectPosX: 50,
          objectPosY: 38,
          zoom: 1,
          borderRadius: 0,
          shadow: false,
        },
      ],
      texts: [],
      logo: { show: false, x: 74, y: 85, width: 20, tone: "white" },
    };
  }

  if (templateType === "collage-1-3") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#FFFFFF",
      slots: [
        {
          id: `slot-hero-${uid()}`,
          x: 1.6,
          y: 1.6,
          width: 96.8,
          height: 62.5,
          url: pick(0),
          objectPosX: 50,
          objectPosY: 38,
          zoom: 1,
          borderRadius: 0,
          shadow: false,
        },
        ...[0, 1, 2].map((i) => ({
          id: `slot-b${i}-${uid()}`,
          x: Number((1.6 + i * 32.75).toFixed(2)),
          y: 65.6,
          width: 31.3,
          height: 32.8,
          url: pick(i + 1) || pick(0),
          objectPosX: 50,
          objectPosY: 40,
          zoom: 1,
          borderRadius: 0,
          shadow: false,
        })),
      ],
      texts: [],
      logo: { show: false, x: 74, y: 85, width: 20, tone: "white" },
    };
  }

  if (templateType === "collage-filmstrip") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#141414",
      slots: [0, 1, 2].map((i) => ({
        id: `slot-film-${i}-${uid()}`,
        x: 6,
        y: 5 + i * 29,
        width: 88,
        height: 26,
        url: pick(i) || pick(0),
        objectPosX: 50,
        objectPosY: 42,
        zoom: 1,
        borderRadius: 0,
        shadow: false,
      })),
      texts: [
        {
          id: `txt-film-${uid()}`,
          x: 6,
          y: 92,
          width: 62,
          text: "35MM ARCHIVE • CAPTURED BY DELAPAN BELAS",
          fontFamily: "mono",
          fontSize: 23,
          lineHeight: 1.1,
          letterSpacing: 0.06,
          bold: false,
          uppercase: true,
          align: "left",
          color: "#D6CFC2",
        },
      ],
      logo: { show: true, x: 74, y: 90, width: 20, tone: "white" },
    };
  }

  if (templateType === "dual-layered") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#FFFFFF",
      slots: [
        {
          id: `slot-main-${uid()}`,
          x: 27,
          y: 12,
          width: 68,
          height: 76,
          url: pick(0),
          objectPosX: 50,
          objectPosY: 35,
          zoom: 1,
          borderRadius: 0,
          shadow: false,
        },
        {
          id: `slot-sub-${uid()}`,
          x: 4,
          y: 26,
          width: 43,
          height: 48,
          url: pick(1) || pick(0),
          objectPosX: 50,
          objectPosY: 35,
          zoom: 1,
          borderRadius: 0,
          shadow: true,
        },
      ],
      texts: [],
      logo: { show: false, x: 73, y: 84, width: 20, tone: "olive" },
    };
  }

  if (templateType === "split-vertical") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#FFFFFF",
      slots: buildGridSlots(1, 2, 1.6, 1.6, 1.4, 0, photoUrls, uid),
      texts: [],
      logo: { show: false, x: 74, y: 85, width: 20, tone: "white" },
    };
  }

  if (templateType === "polaroid-caption") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#F4F4F1",
      slots: [
        {
          id: `slot-pol-${uid()}`,
          x: 7,
          y: 6,
          width: 86,
          height: 72,
          url: pick(0),
          objectPosX: 50,
          objectPosY: 35,
          zoom: 1,
          borderRadius: 0,
          shadow: true,
        },
      ],
      texts: [
        {
          id: `txt-pol-title-${uid()}`,
          x: 7,
          y: 81,
          width: 62,
          text: "Nadila's Graduation Day",
          fontFamily: "serif",
          fontSize: 54,
          lineHeight: 1.05,
          letterSpacing: -0.02,
          bold: false,
          italic: true,
          uppercase: false,
          align: "left",
          color: "#141414",
        },
        {
          id: `txt-pol-date-${uid()}`,
          x: 7,
          y: 88,
          width: 62,
          text: "UNSIKA KARAWANG • DEC 2026",
          fontFamily: "mono",
          fontSize: 24,
          lineHeight: 1.1,
          letterSpacing: 0.06,
          bold: false,
          uppercase: true,
          align: "left",
          color: "#475A34",
        },
      ],
      logo: { show: true, x: 73, y: 84, width: 20, tone: "olive" },
    };
  }

  if (templateType === "magazine-duo") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#F4F4F1",
      slots: [
        {
          id: `slot-mag-${uid()}`,
          x: 42,
          y: 5,
          width: 53,
          height: 90,
          url: pick(0),
          objectPosX: 50,
          objectPosY: 35,
          zoom: 1,
          borderRadius: 0,
          shadow: false,
        },
      ],
      texts: [
        {
          id: `txt-mag-tag-${uid()}`,
          x: 5,
          y: 10,
          width: 34,
          text: "ISSUE NO. 18",
          fontFamily: "mono",
          fontSize: 24,
          lineHeight: 1.1,
          letterSpacing: 0.08,
          bold: true,
          uppercase: true,
          align: "left",
          color: "#475A34",
        },
        {
          id: `txt-mag-h-${uid()}`,
          x: 5,
          y: 18,
          width: 34,
          text: "Silent\nPoetry\nin Frame",
          fontFamily: "serif",
          fontSize: 72,
          lineHeight: 0.95,
          letterSpacing: -0.02,
          bold: false,
          italic: false,
          uppercase: false,
          align: "left",
          color: "#141414",
        },
        {
          id: `txt-mag-body-${uid()}`,
          x: 5,
          y: 44,
          width: 34,
          text: "Setiap momen berharga dirangkum dengan komposisi editorial yang abadi.",
          fontFamily: "sans",
          fontSize: 28,
          lineHeight: 1.35,
          letterSpacing: 0,
          bold: false,
          uppercase: false,
          align: "left",
          color: "#4a4a4a",
        },
      ],
      logo: { show: true, x: 5, y: 84, width: 22, tone: "olive" },
    };
  }

  if (templateType === "framed-single") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#FFFFFF",
      slots: [
        {
          id: `slot-frame-${uid()}`,
          x: 10,
          y: 11,
          width: 80,
          height: 78,
          url: pick(0),
          objectPosX: 50,
          objectPosY: 35,
          zoom: 1,
          borderRadius: 0,
          shadow: false,
        },
      ],
      texts: [],
      logo: { show: false, x: 73, y: 84, width: 20, tone: "white" },
    };
  }

  if (templateType === "full-bleed") {
    return {
      id: `slide-${uid()}`,
      bgColor: "#141414",
      slots: [
        {
          id: `slot-full-${uid()}`,
          x: 0,
          y: 0,
          width: 100,
          height: 100,
          url: pick(0),
          objectPosX: 50,
          objectPosY: 38,
          zoom: 1,
          borderRadius: 0,
          shadow: false,
        },
      ],
      texts: [],
      logo: { show: true, x: 73, y: 84, width: 22, tone: "white" },
    };
  }

  // Blank canvas
  return {
    id: `slide-${uid()}`,
    bgColor: "#F4F4F1",
    slots: [
      {
        id: `slot-blank-${uid()}`,
        x: 0,
        y: 0,
        width: 100,
        height: 100,
        url: pick(0),
        objectPosX: 50,
        objectPosY: 50,
        zoom: 1,
        borderRadius: 0,
        shadow: false,
      },
    ],
    texts: [],
    logo: { show: true, x: 73, y: 84, width: 22, tone: "white" },
  };
}
