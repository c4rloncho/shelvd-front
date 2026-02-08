import { useState, useEffect } from "react";
import type { ColorTheme, TextAlign, PageMode, ReaderSettings } from "./constants";

const STORAGE_KEYS = {
  fontSize: "reader-fontSize",
  fontFamily: "reader-fontFamily",
  pageMode: "reader-pageMode",
  lineHeight: "reader-lineHeight",
  colorTheme: "reader-colorTheme",
  textAlign: "reader-textAlign",
} as const;

export function useReaderSettings() {
  const [fontSize, setFontSize] = useState(16);
  const [fontFamily, setFontFamily] = useState("serif");
  const [pageMode, setPageMode] = useState<PageMode>("single");
  const [lineHeight, setLineHeight] = useState(1.6);
  const [colorTheme, setColorTheme] = useState<ColorTheme>("dark");
  const [textAlign, setTextAlign] = useState<TextAlign>("justify");

  // Cargar preferencias desde localStorage
  useEffect(() => {
    const saved = {
      fontSize: localStorage.getItem(STORAGE_KEYS.fontSize),
      fontFamily: localStorage.getItem(STORAGE_KEYS.fontFamily),
      pageMode: localStorage.getItem(STORAGE_KEYS.pageMode),
      lineHeight: localStorage.getItem(STORAGE_KEYS.lineHeight),
      colorTheme: localStorage.getItem(STORAGE_KEYS.colorTheme),
      textAlign: localStorage.getItem(STORAGE_KEYS.textAlign),
    };

    if (saved.fontSize) setFontSize(Number(saved.fontSize));
    if (saved.fontFamily) setFontFamily(saved.fontFamily);
    if (saved.pageMode) setPageMode(saved.pageMode as PageMode);
    if (saved.lineHeight) setLineHeight(Number(saved.lineHeight));
    if (saved.colorTheme) setColorTheme(saved.colorTheme as ColorTheme);
    if (saved.textAlign) setTextAlign(saved.textAlign as TextAlign);
  }, []);

  // Persistir cambios
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.fontSize, fontSize.toString());
    localStorage.setItem(STORAGE_KEYS.fontFamily, fontFamily);
    localStorage.setItem(STORAGE_KEYS.pageMode, pageMode);
    localStorage.setItem(STORAGE_KEYS.lineHeight, lineHeight.toString());
    localStorage.setItem(STORAGE_KEYS.colorTheme, colorTheme);
    localStorage.setItem(STORAGE_KEYS.textAlign, textAlign);
  }, [fontSize, fontFamily, pageMode, lineHeight, colorTheme, textAlign]);

  const settings: ReaderSettings = {
    fontSize,
    fontFamily,
    pageMode,
    lineHeight,
    colorTheme,
    textAlign,
  };

  return {
    settings,
    fontSize,
    setFontSize,
    fontFamily,
    setFontFamily,
    pageMode,
    setPageMode,
    lineHeight,
    setLineHeight,
    colorTheme,
    setColorTheme,
    textAlign,
    setTextAlign,
  };
}
