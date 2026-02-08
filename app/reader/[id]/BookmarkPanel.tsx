"use client";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Bookmark, BookmarkCheck, X } from "lucide-react";
import type { Bookmark as BookmarkType } from "./constants";

interface BookmarkPanelProps {
  bookmarks: BookmarkType[];
  isCurrentBookmarked: boolean;
  onToggleCurrent: () => void;
  onNavigate: (cfi: string) => void;
  onRemove: (id: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function BookmarkPanel({
  bookmarks,
  isCurrentBookmarked,
  onToggleCurrent,
  onNavigate,
  onRemove,
  open,
  onOpenChange,
}: BookmarkPanelProps) {
  const Icon = isCurrentBookmarked ? BookmarkCheck : Bookmark;

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="outline"
        size="sm"
        onClick={onToggleCurrent}
        className="h-8 w-8 p-0 md:h-9 md:w-auto md:px-3"
        title={isCurrentBookmarked ? "Quitar marcador" : "Agregar marcador"}
      >
        <Icon className="h-4 w-4" />
      </Button>

      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0 md:h-9 md:w-auto md:px-3"
            title="Ver marcadores"
          >
            <Bookmark className="h-4 w-4" />
            {bookmarks.length > 0 && (
              <span className="ml-1 text-xs hidden md:inline">
                {bookmarks.length}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-80 max-h-[500px] overflow-y-auto"
          align="end"
        >
          <div className="space-y-2">
            <div className="sticky top-0 bg-popover pb-2 border-b border-border">
              <h4 className="font-semibold text-sm">Marcadores</h4>
            </div>
            {bookmarks.length > 0 ? (
              <div className="space-y-1">
                {bookmarks
                  .sort((a, b) => b.timestamp - a.timestamp)
                  .map((bm) => (
                    <div
                      key={bm.id}
                      className="flex items-center gap-2 group"
                    >
                      <button
                        onClick={() => {
                          onNavigate(bm.cfi);
                          onOpenChange(false);
                        }}
                        className="flex-1 text-left px-3 py-2 text-sm hover:bg-accent rounded-md transition-colors min-w-0"
                      >
                        <span className="block truncate">{bm.label}</span>
                        <span className="text-xs text-muted-foreground">
                          Página {bm.page} · {new Date(bm.timestamp).toLocaleDateString()}
                        </span>
                      </button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemove(bm.id)}
                        className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No hay marcadores
              </p>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
