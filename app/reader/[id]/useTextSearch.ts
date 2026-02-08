import { useState, useCallback, useRef } from "react";
import type { Book as EpubBook } from "epubjs";

export interface SearchResult {
  cfi: string;
  excerpt: string;
  sectionIndex: number;
}

export function useTextSearch(epubBook: EpubBook | null) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const abortRef = useRef(false);

  const search = useCallback(
    async (searchQuery: string) => {
      if (!epubBook || !searchQuery.trim()) return;

      abortRef.current = false;
      setIsSearching(true);
      setResults([]);

      const allResults: SearchResult[] = [];
      const spine = epubBook.spine as any;

      try {
        let i = 0;
        while (true) {
          if (abortRef.current) break;

          const section = spine.get(i);
          if (!section) break;

          try {
            await section.load(epubBook.load.bind(epubBook));
            const found = section.find(searchQuery);

            for (const match of found) {
              allResults.push({
                cfi: match.cfi,
                excerpt: match.excerpt,
                sectionIndex: i,
              });
            }

            section.unload();
          } catch {
            // skip broken sections
          }

          i++;
          if (i > 1000) break;

          // Yield every 5 sections
          if (i % 5 === 0) {
            setResults([...allResults]);
            await new Promise((r) => setTimeout(r, 0));
          }
        }
      } finally {
        setResults([...allResults]);
        setIsSearching(false);
      }
    },
    [epubBook]
  );

  const clearSearch = useCallback(() => {
    abortRef.current = true;
    setQuery("");
    setResults([]);
    setIsSearching(false);
  }, []);

  return { query, setQuery, results, isSearching, search, clearSearch };
}
