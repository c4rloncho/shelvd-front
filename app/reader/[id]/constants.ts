export interface TocItem {
  label: string;
  href: string;
  subitems?: TocItem[];
}

export interface Bookmark {
  id: string;
  cfi: string;
  page: number;
  label: string;
  timestamp: number;
}

export type ColorTheme = "dark" | "light" | "sepia" | "high-contrast";
export type TextAlign = "justify" | "left" | "center";
export type PageMode = "single" | "double";

export interface ReaderSettings {
  fontSize: number;
  fontFamily: string;
  pageMode: PageMode;
  lineHeight: number;
  colorTheme: ColorTheme;
  textAlign: TextAlign;
}

export const THEME_COLORS: Record<
  ColorTheme,
  { background: string; text: string; heading: string; link: string }
> = {
  light: {
    background: "#ffffff",
    text: "#1a1a1a",
    heading: "#000000",
    link: "#2563eb",
  },
  sepia: {
    background: "#f4ecd8",
    text: "#5c4a3a",
    heading: "#3d2f23",
    link: "#8b6914",
  },
  "high-contrast": {
    background: "#000000",
    text: "#ffffff",
    heading: "#ffffff",
    link: "#00ffff",
  },
  dark: {
    background: "oklch(0.23 0.025 250)",
    text: "oklch(0.88 0.01 250)",
    heading: "oklch(0.98 0.005 250)",
    link: "oklch(0.72 0.12 240)",
  },
};

export const FONT_OPTIONS = [
  { value: "serif", label: "Serif" },
  { value: "sans-serif", label: "Sans Serif" },
  { value: "monospace", label: "Monospace" },
  { value: "Georgia, serif", label: "Georgia" },
  { value: "'Times New Roman', serif", label: "Times New Roman" },
  { value: "Arial, sans-serif", label: "Arial" },
  { value: "'Courier New', monospace", label: "Courier New" },
  { value: "Verdana, sans-serif", label: "Verdana" },
];

/** Detecta el tipo de archivo a partir de la URL */
export function detectFileType(url: string): "epub" | "pdf" {
  const path = url.split("?")[0].toLowerCase();
  if (path.endsWith(".pdf")) return "pdf";
  // .epub, .mobi, y otros formatos se manejan via epubjs
  return "epub";
}
