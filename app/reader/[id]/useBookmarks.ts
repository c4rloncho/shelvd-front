import { useState, useEffect, useCallback } from "react";
import type { Bookmark } from "./constants";

export function useBookmarks(bookId: number) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const storageKey = `bookmarks-${bookId}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setBookmarks(JSON.parse(saved));
    } catch {
      // corrupted data
    }
  }, [storageKey]);

  const persist = useCallback(
    (updated: Bookmark[]) => {
      setBookmarks(updated);
      localStorage.setItem(storageKey, JSON.stringify(updated));
    },
    [storageKey]
  );

  const addBookmark = useCallback(
    (cfi: string, page: number, label: string) => {
      const bm: Bookmark = {
        id: crypto.randomUUID(),
        cfi,
        page,
        label,
        timestamp: Date.now(),
      };
      persist([...bookmarks, bm]);
    },
    [bookmarks, persist]
  );

  const removeBookmark = useCallback(
    (id: string) => {
      persist(bookmarks.filter((b) => b.id !== id));
    },
    [bookmarks, persist]
  );

  const isBookmarked = useCallback(
    (cfi: string) => bookmarks.some((b) => b.cfi === cfi),
    [bookmarks]
  );

  const toggleBookmark = useCallback(
    (cfi: string, page: number, label: string) => {
      const existing = bookmarks.find((b) => b.cfi === cfi);
      if (existing) {
        removeBookmark(existing.id);
      } else {
        addBookmark(cfi, page, label);
      }
    },
    [bookmarks, addBookmark, removeBookmark]
  );

  return { bookmarks, addBookmark, removeBookmark, toggleBookmark, isBookmarked };
}
