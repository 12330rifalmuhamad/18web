import type { CSSProperties } from "react";
import type { InvoiceFontFamily, InvoiceTextStyle } from "./types";

export const INVOICE_FONT_OPTIONS: {
  id: InvoiceFontFamily;
  label: string;
  cssFont: string;
}[] = [
  { id: "sans", label: "Plus Jakarta Sans", cssFont: '"Plus Jakarta Sans", Arial, sans-serif' },
  { id: "serif", label: "Cormorant Serif", cssFont: '"Cormorant Garamond", Georgia, serif' },
  { id: "display", label: "Cinzel Display", cssFont: '"Cinzel", Georgia, serif' },
  { id: "mono", label: "Monospace", cssFont: 'ui-monospace, SFMono-Regular, Menlo, monospace' },
];

export const getCssFontFamily = (font?: InvoiceFontFamily): string => {
  return (
    INVOICE_FONT_OPTIONS.find((f) => f.id === font)?.cssFont ||
    INVOICE_FONT_OPTIONS[0].cssFont
  );
};

export const buildTextStyleCss = (
  style?: InvoiceTextStyle,
  fallbackFont?: InvoiceFontFamily
): CSSProperties => ({
  ...(style?.fontFamily || fallbackFont
    ? { fontFamily: getCssFontFamily(style?.fontFamily || fallbackFont) }
    : {}),
  ...(style?.fontSize ? { fontSize: `${style.fontSize}px` } : {}),
  ...(style?.bold !== undefined ? { fontWeight: style.bold ? 700 : 400 } : {}),
  ...(style?.italic !== undefined ? { fontStyle: style.italic ? "italic" : "normal" } : {}),
  ...(style?.underline !== undefined
    ? { textDecoration: style.underline ? "underline" : "none" }
    : {}),
  ...(style?.align ? { textAlign: style.align } : {}),
  ...(style?.color ? { color: style.color } : {}),
});

export const DEFAULT_COMPANY_INFO = {
  domain: "delapanbelas.pro",
  address: "Jl. Pd. Cikampek, E7 no 23",
  phone: "087889642204",
  email: "delapnbelas@gmail.com",
  signerName: "Delapanbelas.Pro",
  signerRole: "Finance Dept",
};

export const formatRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

export const formatNumberId = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);

export const formatRpId = (amount: number) => `Rp ${formatNumberId(amount)}`;

export const formatDateSlash = (dateStr: string) => {
  if (!dateStr) return "-";
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  return dateStr;
};

const terbilangCore = (num: number): string => {
  const satuan = [
    "",
    "Satu",
    "Dua",
    "Tiga",
    "Empat",
    "Lima",
    "Enam",
    "Tujuh",
    "Delapan",
    "Sembilan",
    "Sepuluh",
    "Sebelas",
  ];
  const n = Math.floor(Math.abs(num));
  if (n < 12) return satuan[n];
  if (n < 20) return `${terbilangCore(n - 10)} Belas`;
  if (n < 100) {
    const puluh = `${terbilangCore(Math.floor(n / 10))} Puluh`;
    const sisa = n % 10;
    return sisa ? `${puluh} ${terbilangCore(sisa)}` : puluh;
  }
  if (n < 200) {
    const sisa = n - 100;
    return sisa ? `Seratus ${terbilangCore(sisa)}` : "Seratus";
  }
  if (n < 1000) {
    const ratus = `${terbilangCore(Math.floor(n / 100))} Ratus`;
    const sisa = n % 100;
    return sisa ? `${ratus} ${terbilangCore(sisa)}` : ratus;
  }
  if (n < 2000) {
    const sisa = n - 1000;
    return sisa ? `Seribu ${terbilangCore(sisa)}` : "Seribu";
  }
  if (n < 1_000_000) {
    const ribu = `${terbilangCore(Math.floor(n / 1000))} Ribu`;
    const sisa = n % 1000;
    return sisa ? `${ribu} ${terbilangCore(sisa)}` : ribu;
  }
  if (n < 1_000_000_000) {
    const juta = `${terbilangCore(Math.floor(n / 1_000_000))} Juta`;
    const sisa = n % 1_000_000;
    return sisa ? `${juta} ${terbilangCore(sisa)}` : juta;
  }
  if (n < 1_000_000_000_000) {
    const miliar = `${terbilangCore(Math.floor(n / 1_000_000_000))} Miliar`;
    const sisa = n % 1_000_000_000;
    return sisa ? `${miliar} ${terbilangCore(sisa)}` : miliar;
  }
  const triliun = `${terbilangCore(Math.floor(n / 1_000_000_000_000))} Triliun`;
  const sisa = n % 1_000_000_000_000;
  return sisa ? `${triliun} ${terbilangCore(sisa)}` : triliun;
};

export const terbilangRupiah = (amount: number): string => {
  const n = Math.round(amount || 0);
  if (n <= 0) return "Nol Rupiah";
  return `${terbilangCore(n).replace(/\s+/g, " ").trim()} Rupiah`;
};
