import { useState, useCallback } from "react";

export function useFullscreen() {
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);

  const toggleHeader = useCallback(() => {
    setIsHeaderVisible((prev) => !prev);
  }, []);

  const showHeader = useCallback(() => {
    setIsHeaderVisible(true);
  }, []);

  return { isHeaderVisible, showHeader, toggleHeader };
}
