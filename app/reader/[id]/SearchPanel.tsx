"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Search, X, Loader2 } from "lucide-react";
import type { SearchResult } from "./useTextSearch";

interface SearchPanelProps {
  query: string;
  setQuery: (q: string) => void;
  results: SearchResult[];
  isSearching: boolean;
  onSearch: (q: string) => void;
  onClear: () => void;
  onNavigate: (cfi: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function SearchPanel({
  query,
  setQuery,
  results,
  isSearching,
  onSearch,
  onClear,
  onNavigate,
  open,
  onOpenChange,
}: SearchPanelProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) onSearch(query.trim());
  };

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 w-8 p-0 md:h-9 md:w-auto md:px-3"
          title="Buscar en el libro"
        >
          <Search className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-80 max-h-[500px] overflow-y-auto"
        align="end"
      >
        <div className="space-y-2">
          <div className="sticky top-0 bg-popover pb-2 border-b border-border">
            <h4 className="font-semibold text-sm mb-2">Buscar</h4>
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar texto..."
                className="h-8 text-sm"
                autoFocus
              />
              {query && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onClear}
                  className="h-8 w-8 p-0 flex-shrink-0"
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </form>
          </div>

          {isSearching && (
            <div className="flex items-center gap-2 py-4 justify-center text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Buscando... ({results.length} encontrados)
            </div>
          )}

          {!isSearching && results.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground px-1">
                {results.length} resultado{results.length !== 1 ? "s" : ""}
              </p>
              {results.map((r, i) => (
                <button
                  key={i}
                  onClick={() => {
                    onNavigate(r.cfi);
                    onOpenChange(false);
                  }}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-accent rounded-md transition-colors"
                >
                  <span className="line-clamp-2">{r.excerpt}</span>
                </button>
              ))}
            </div>
          )}

          {!isSearching && query && results.length === 0 && (
            <p className="text-sm text-muted-foreground py-4 text-center">
              Sin resultados para &quot;{query}&quot;
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
