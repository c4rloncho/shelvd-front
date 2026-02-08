"use client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  BookCopy,
  BookOpen,
  Settings,
} from "lucide-react";
import { FONT_OPTIONS } from "./constants";
import type { ColorTheme, TextAlign, PageMode } from "./constants";

interface ReaderSettingsPanelProps {
  fontSize: number;
  setFontSize: (v: number) => void;
  fontFamily: string;
  setFontFamily: (v: string) => void;
  pageMode: PageMode;
  setPageMode: (v: PageMode) => void;
  lineHeight: number;
  setLineHeight: (v: number) => void;
  colorTheme: ColorTheme;
  setColorTheme: (v: ColorTheme) => void;
  textAlign: TextAlign;
  setTextAlign: (v: TextAlign) => void;
}

export default function ReaderSettingsPanel({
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
}: ReaderSettingsPanelProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 w-8 p-0 md:h-9 md:w-auto md:px-3"
        >
          <Settings className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[calc(100vw-2rem)] max-w-96 max-h-[600px] overflow-y-auto"
        align="end"
      >
        <div className="space-y-4 pb-2">
          <div className="space-y-2 sticky top-0 bg-popover pb-2 border-b border-border">
            <h4 className="font-semibold text-sm">Configuración de lectura</h4>
          </div>

          {/* Tamaño de fuente */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="fontSize" className="text-sm">
                Tamaño de fuente
              </Label>
              <span className="text-sm text-muted-foreground">{fontSize}</span>
            </div>
            <Slider
              id="fontSize"
              min={10}
              max={36}
              step={1}
              value={[fontSize]}
              onValueChange={(value) => setFontSize(value[0])}
              className="w-full"
            />
          </div>

          {/* Tipo de fuente */}
          <div className="space-y-2">
            <Label htmlFor="fontFamily" className="text-sm">
              Tipo de fuente
            </Label>
            <Select value={fontFamily} onValueChange={setFontFamily}>
              <SelectTrigger id="fontFamily">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Vista de página */}
          <div className="space-y-2">
            <Label className="text-sm">Vista de página</Label>
            <div className="flex gap-2">
              <Button
                variant={pageMode === "single" ? "default" : "outline"}
                size="sm"
                onClick={() => setPageMode("single")}
                className="flex-1 flex items-center justify-center gap-2"
              >
                <BookOpen className="h-4 w-4" />
                <span>Simple</span>
              </Button>
              <Button
                variant={pageMode === "double" ? "default" : "outline"}
                size="sm"
                onClick={() => setPageMode("double")}
                className="flex-1 flex items-center justify-center gap-2"
              >
                <BookCopy className="h-4 w-4" />
                <span>Doble</span>
              </Button>
            </div>
          </div>

          {/* Espaciado de líneas */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="lineHeight" className="text-sm">
                Espaciado de líneas
              </Label>
              <span className="text-sm text-muted-foreground">
                {lineHeight.toFixed(1)}
              </span>
            </div>
            <Slider
              id="lineHeight"
              min={1.0}
              max={2.5}
              step={0.1}
              value={[lineHeight]}
              onValueChange={(value) => setLineHeight(value[0])}
              className="w-full"
            />
          </div>

          {/* Tema de color */}
          <div className="space-y-2">
            <Label className="text-sm">Tema de color</Label>
            <div className="grid grid-cols-2 gap-2">
              {([
                { key: "dark", label: "Oscuro", bg: "bg-slate-900", border: "border-slate-600" },
                { key: "light", label: "Claro", bg: "bg-white", border: "border-slate-300" },
                { key: "sepia", label: "Sepia", bg: "bg-amber-100", border: "border-amber-400" },
                { key: "high-contrast", label: "Alto contraste", bg: "bg-black", border: "border-white" },
              ] as const).map((theme) => (
                <Button
                  key={theme.key}
                  variant={colorTheme === theme.key ? "default" : "outline"}
                  size="sm"
                  onClick={() => setColorTheme(theme.key)}
                  className="flex items-center justify-center gap-2"
                >
                  <div
                    className={`w-3 h-3 rounded-full ${theme.bg} border ${theme.border}`}
                  />
                  <span>{theme.label}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Alineación */}
          <div className="space-y-2">
            <Label className="text-sm">Alineación</Label>
            <div className="flex gap-2">
              {([
                { key: "left", label: "Izquierda", icon: AlignLeft },
                { key: "center", label: "Centro", icon: AlignCenter },
                { key: "justify", label: "Justificado", icon: AlignJustify },
              ] as const).map((align) => (
                <Button
                  key={align.key}
                  variant={textAlign === align.key ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTextAlign(align.key)}
                  className="flex-1 flex items-center justify-center gap-2"
                >
                  <align.icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{align.label}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
