"use client";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { List, Maximize, Minimize } from "lucide-react";
import type { Book } from "@/lib/api";
import type { TocItem } from "./constants";
import type { ReactNode } from "react";

interface ReaderHeaderProps {
  book: Book | null;
  loading: boolean;
  fileType: "epub" | "pdf" | null;
  isVisible: boolean;
  onBack: () => void;
  // TOC
  tableOfContents: TocItem[];
  isTocOpen: boolean;
  setIsTocOpen: (open: boolean) => void;
  onGoToChapter: (href: string) => void;
  // Progress
  currentPage: number;
  totalPages: number;
  progressPercent: number;
  // Navigation
  onPrevPage: () => void;
  onNextPage: () => void;
  // Fullscreen
  onToggleHeader: () => void;
  // Slots for panels
  settingsPanel: ReactNode;
  searchPanel: ReactNode;
  bookmarkPanel: ReactNode;
}

export default function ReaderHeader({
  book,
  loading,
  fileType,
  isVisible,
  onBack,
  tableOfContents,
  isTocOpen,
  setIsTocOpen,
  onGoToChapter,
  currentPage,
  totalPages,
  progressPercent,
  onPrevPage,
  onNextPage,
  onToggleHeader,
  settingsPanel,
  searchPanel,
  bookmarkPanel,
}: ReaderHeaderProps) {
  const renderTocItem = (item: TocItem, level = 0) => (
    <div key={item.href} style={{ marginLeft: `${level * 12}px` }}>
      <button
        onClick={() => onGoToChapter(item.href)}
        className="w-full text-left px-3 py-2 text-sm hover:bg-accent rounded-md transition-colors"
      >
        {item.label}
      </button>
      {item.subitems?.map((subitem) => renderTocItem(subitem, level + 1))}
    </div>
  );

  return (
    <div
      className={`border-b border-border bg-card transition-transform duration-300 ease-in-out ${
        isVisible
          ? "translate-y-0"
          : "-translate-y-full absolute w-full z-30 pointer-events-none"
      }`}
      style={{ flexShrink: isVisible ? 0 : undefined }}
    >
      <div className="px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="flex-shrink-0"
          >
            ← Volver
          </Button>
          {book && (
            <div className="min-w-0 flex-1">
              <h1 className="font-semibold text-sm truncate">{book.title}</h1>
              {book.author && (
                <p className="text-xs text-muted-foreground truncate">
                  {book.author}
                </p>
              )}
            </div>
          )}
        </div>

        {!loading && (
          <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
            {/* Search */}
            {fileType === "epub" && searchPanel}

            {/* Bookmarks */}
            {fileType === "epub" && bookmarkPanel}

            {/* TOC */}
            {fileType === "epub" && (
              <Popover open={isTocOpen} onOpenChange={setIsTocOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 p-0 md:h-9 md:w-auto md:px-3"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-80 max-h-[500px] overflow-y-auto"
                  align="end"
                >
                  <div className="space-y-2">
                    <div className="sticky top-0 bg-popover pb-2 border-b border-border">
                      <h4 className="font-semibold text-sm">Capítulos</h4>
                    </div>
                    {tableOfContents.length > 0 ? (
                      <div className="space-y-1">
                        {tableOfContents.map((item) => renderTocItem(item))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground py-4 text-center">
                        No hay capítulos disponibles
                      </p>
                    )}
                  </div>
                </PopoverContent>
              </Popover>
            )}

            {/* Settings */}
            {fileType === "epub" && settingsPanel}

            {/* Progress */}
            {totalPages > 0 && (
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {currentPage} / {totalPages}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {progressPercent}%
                </span>
              </div>
            )}

            {/* Navigation */}
            {fileType === "epub" && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onPrevPage}
                  className="h-8 w-8 p-0 md:h-9 md:w-auto md:px-3"
                >
                  <span className="hidden md:inline">← Anterior</span>
                  <span className="md:hidden">←</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onNextPage}
                  className="h-8 w-8 p-0 md:h-9 md:w-auto md:px-3"
                >
                  <span className="hidden md:inline">Siguiente →</span>
                  <span className="md:hidden">→</span>
                </Button>
              </>
            )}

            {/* Fullscreen toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={onToggleHeader}
              className="h-8 w-8 p-0 md:h-9 md:w-auto md:px-3"
              title="Pantalla completa"
            >
              <Maximize className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Progress bar */}
      {!loading && totalPages > 0 && fileType === "epub" && (
        <div className="px-4 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-xs font-medium text-muted-foreground min-w-[45px] text-right">
              {progressPercent}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
