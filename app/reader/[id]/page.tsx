"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Book, BookProgress, booksApi, progressApi } from "@/lib/api";
import { cacheBook, getCachedBook } from "@/lib/bookCache";
import ePub, { Book as EpubBook, Rendition } from "epubjs";
import { debounce } from "lodash";
import { Minimize } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import BookLoadingAnimation from "@/components/BookLoadingAnimation";
import BackgroundBlobs from "@/components/BackgroundBlobs";
import ReaderSettingsPanel from "./ReaderSettingsPanel";
import ReaderHeader from "./ReaderHeader";
import SearchPanel from "./SearchPanel";
import BookmarkPanel from "./BookmarkPanel";
import { useReaderSettings } from "./useReaderSettings";
import { useTextSearch } from "./useTextSearch";
import { useBookmarks } from "./useBookmarks";
import { useFullscreen } from "./useFullscreen";
import { THEME_COLORS, detectFileType } from "./constants";
import type { TocItem } from "./constants";

const PDFViewer = dynamic(() => import("@/components/PDFViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <BookLoadingAnimation />
    </div>
  ),
});

export default function ReaderPage() {
  const params = useParams();
  const router = useRouter();
  const bookId = Number(params.id);

  const viewerRef = useRef<HTMLDivElement>(null);
  const renditionRef = useRef<Rendition | null>(null);
  const epubBookRef = useRef<EpubBook | null>(null);

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isViewerReady, setIsViewerReady] = useState(false);
  const lastSavedPageRef = useRef<number>(0);
  const [tableOfContents, setTableOfContents] = useState<TocItem[]>([]);
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [fileType, setFileType] = useState<"epub" | "pdf" | null>(null);
  const [pdfData, setPdfData] = useState<ArrayBuffer | null>(null);
  const [currentCfi, setCurrentCfi] = useState<string>("");

  // Popover states
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isBookmarkListOpen, setIsBookmarkListOpen] = useState(false);

  const {
    settings,
    fontSize, setFontSize,
    fontFamily, setFontFamily,
    pageMode, setPageMode,
    lineHeight, setLineHeight,
    colorTheme, setColorTheme,
    textAlign, setTextAlign,
  } = useReaderSettings();

  const { query, setQuery, results, isSearching, search, clearSearch } =
    useTextSearch(epubBookRef.current);

  const { bookmarks, removeBookmark, toggleBookmark, isBookmarked } =
    useBookmarks(bookId);

  const { isHeaderVisible, showHeader, toggleHeader } = useFullscreen();

  const saveProgress = useRef(
    debounce(
      async (bookId: number, page: number, total: number, cfi?: string) => {
        try {
          await progressApi.updateProgress(bookId, page, total, cfi);
        } catch (error) {
          console.error("Error al guardar progreso:", error);
        }
      },
      2000
    )
  ).current;

  // Aplicar estilos al rendition de epubjs
  const applyReaderStyles = () => {
    if (!renditionRef.current) return;

    const colors = THEME_COLORS[colorTheme];

    renditionRef.current.themes.fontSize(`${fontSize}px`);
    renditionRef.current.spread(pageMode === "double" ? "auto" : "none");

    renditionRef.current.themes.default({
      body: {
        color: `${colors.text} !important`,
        background: `${colors.background} !important`,
        "line-height": `${lineHeight} !important`,
        "font-family": `${fontFamily} !important`,
        "text-align": `${textAlign} !important`,
      },
      p: {
        color: `${colors.text} !important`,
        "font-family": `${fontFamily} !important`,
        "text-align": `${textAlign} !important`,
      },
      "h1, h2, h3, h4, h5, h6": {
        color: `${colors.heading} !important`,
        "font-family": `${fontFamily} !important`,
      },
      a: {
        color: `${colors.link} !important`,
      },
      "div, section, article": {
        "text-align": `${textAlign} !important`,
      },
      "img, svg, figure, .image, .fig, [class*='image'], [class*='fig']": {
        float: "none !important",
        display: "block !important",
        margin: "0 auto !important",
        "max-width": "100% !important",
        clear: "both !important",
      },
      "figure *, .image *, [class*='image'] *": {
        float: "none !important",
      },
    });
  };

  // Resize rendition when header visibility changes
  useEffect(() => {
    if (loading) return;
    const timeout = setTimeout(() => {
      if (renditionRef.current && viewerRef.current) {
        const width = viewerRef.current.offsetWidth;
        const height = viewerRef.current.offsetHeight;
        if (width > 0 && height > 0) {
          renditionRef.current.resize(width, height);
        }
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [isHeaderVisible, loading]);

  // Guardar progreso antes de salir
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (currentPage > 0) {
        saveProgress.flush();
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [currentPage]);

  // Marcar cuando el viewer está listo
  useEffect(() => {
    if (viewerRef.current) {
      setIsViewerReady(true);
    }
  }, []);

  // Redirigir si el libro fue eliminado
  useEffect(() => {
    if (error && error.includes("ya no existe")) {
      const timer = setTimeout(() => router.push("/dashboard"), 3000);
      return () => clearTimeout(timer);
    }
  }, [error, router]);

  // Aplicar estilos y redimensionar cuando cambien las preferencias
  useEffect(() => {
    if (renditionRef.current) {
      applyReaderStyles();

      if (viewerRef.current) {
        const width = viewerRef.current.offsetWidth;
        const height = viewerRef.current.offsetHeight;
        if (width > 0 && height > 0) {
          renditionRef.current.resize(width, height);
        }
      }
    }
  }, [fontSize, fontFamily, pageMode, lineHeight, colorTheme, textAlign]);

  // Redimensionar rendition cuando cambia el tamaño de la ventana
  useEffect(() => {
    const handleResize = debounce(() => {
      if (renditionRef.current && viewerRef.current) {
        const width = viewerRef.current.offsetWidth;
        const height = viewerRef.current.offsetHeight;
        if (width > 0 && height > 0) {
          renditionRef.current.resize(width, height);
        }
      }
    }, 200);

    window.addEventListener("resize", handleResize);
    return () => {
      handleResize.cancel();
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Cargar y renderizar el libro
  useEffect(() => {
    const loadAndRenderBook = async () => {
      if (!viewerRef.current) return;

      try {
        setLoading(true);

        let bookData;
        try {
          bookData = await booksApi.getById(bookId);
        } catch (apiError: any) {
          if (
            apiError.message.includes("404") ||
            apiError.message.includes("no encontrado")
          ) {
            throw new Error(
              "Este libro ya no existe. Es posible que haya sido eliminado."
            );
          }
          throw apiError;
        }
        setBook(bookData);

        if (!bookData.bookUrl) {
          throw new Error("URL del libro no disponible");
        }

        const detectedFileType = detectFileType(bookData.bookUrl);
        setFileType(detectedFileType);

        // Obtener del caché o descargar
        let arrayBuffer = await getCachedBook(bookId, bookData.bookUrl);

        if (!arrayBuffer) {
          const response = await fetch(bookData.bookUrl);
          if (!response.ok) {
            throw new Error(`Error al descargar el libro: ${response.status}`);
          }
          arrayBuffer = await response.arrayBuffer();

          try {
            await cacheBook(bookId, arrayBuffer, bookData.bookUrl);
          } catch (cacheError) {
            console.error("Error al guardar en caché:", cacheError);
          }
        }

        // PDF: guardar buffer y salir
        if (detectedFileType === "pdf") {
          setPdfData(arrayBuffer);
          try {
            const savedProgress = await progressApi.getProgress(bookId);
            if (savedProgress && savedProgress.currentPage > 0) {
              setCurrentPage(savedProgress.currentPage);
              lastSavedPageRef.current = savedProgress.currentPage;
            }
          } catch {
            // Sin progreso guardado
          }
          setLoading(false);
          return;
        }

        // EPUB / MOBI: renderizar con epubjs
        const epubBook = ePub(arrayBuffer);
        epubBookRef.current = epubBook;

        if (viewerRef.current) {
          viewerRef.current.innerHTML = "";
        }

        const containerWidth =
          viewerRef.current?.offsetWidth || window.innerWidth;
        const containerHeight =
          viewerRef.current?.offsetHeight || window.innerHeight - 61;
        const rendition = epubBook.renderTo(viewerRef.current, {
          width: containerWidth,
          height: containerHeight,
          flow: "paginated",
          manager: "default",
          spread: pageMode === "double" ? "auto" : "none",
        });
        renditionRef.current = rendition;

        // Cargar progreso
        let savedProgress: BookProgress | null = null;
        try {
          savedProgress = await progressApi.getProgress(bookId);
        } catch {
          // Sin progreso guardado
        }

        const savedLocationLS = localStorage.getItem(
          `book-${bookId}-location`
        );
        const savedCFI = savedProgress?.currentCFI || savedLocationLS;

        await epubBook.ready;

        // Restaurar posición
        try {
          if (savedProgress && savedProgress.currentPage > 0 && savedCFI) {
            setCurrentPage(savedProgress.currentPage);
            lastSavedPageRef.current = savedProgress.currentPage;
            try {
              await rendition.display(savedCFI);
            } catch {
              await rendition.display();
            }
          } else if (savedCFI) {
            try {
              await rendition.display(savedCFI);
            } catch {
              await rendition.display();
            }
          } else {
            await rendition.display();
          }
        } catch {
          try {
            await rendition.display();
          } catch (finalError) {
            throw finalError;
          }
        }

        // Scroll del ratón dentro del iframe
        let scrollTimeout: NodeJS.Timeout | null = null;
        let isScrolling = false;
        let prevIframeWindow: Window | null = null;

        const handleBookWheel = (event: WheelEvent) => {
          if (isScrolling) return;
          if (event.deltaY > 0) {
            rendition.next();
          } else if (event.deltaY < 0) {
            rendition.prev();
          }
          isScrolling = true;
          if (scrollTimeout) clearTimeout(scrollTimeout);
          scrollTimeout = setTimeout(() => {
            isScrolling = false;
          }, 300);
        };

        rendition.on("rendered", () => {
          const iframe = viewerRef.current?.querySelector("iframe");
          if (!iframe) return;

          const currentSandbox = iframe.getAttribute("sandbox");
          if (currentSandbox !== null) {
            iframe.setAttribute(
              "sandbox",
              "allow-same-origin allow-scripts allow-popups allow-forms"
            );
          }

          // Limpiar listener del iframe anterior
          if (prevIframeWindow) {
            prevIframeWindow.removeEventListener("wheel", handleBookWheel);
          }
          if (iframe.contentWindow) {
            iframe.contentWindow.addEventListener("wheel", handleBookWheel);
            prevIframeWindow = iframe.contentWindow;
          }
        });

        // Tracking de progreso
        rendition.on("relocated", (location: any) => {
          const { start } = location;
          const cfi = start.cfi;

          setCurrentCfi(cfi);
          localStorage.setItem(`book-${bookId}-location`, cfi);

          const locations = epubBookRef.current?.locations;
          const totalLocations = locations ? (locations as any).length() : 0;

          if (totalLocations > 0 && start.location !== undefined) {
            const currentPageNum = start.location + 1;
            setCurrentPage(currentPageNum);
            setTotalPages(totalLocations);

            if (currentPageNum !== lastSavedPageRef.current) {
              saveProgress(bookId, currentPageNum, totalLocations, cfi);
              lastSavedPageRef.current = currentPageNum;
            }
          } else if (start.displayed?.page && start.displayed?.total) {
            setCurrentPage(start.displayed.page);
            setTotalPages(start.displayed.total);

            if (start.displayed.page !== lastSavedPageRef.current) {
              saveProgress(
                bookId,
                start.displayed.page,
                start.displayed.total,
                cfi
              );
              lastSavedPageRef.current = start.displayed.page;
            }
          }
        });

        applyReaderStyles();

        // Tabla de contenidos
        const navigation = epubBook.navigation;
        if (navigation?.toc) {
          setTableOfContents(navigation.toc as TocItem[]);
        }

        // Generar locations para progreso global
        try {
          await epubBook.locations.generate(1024);
        } catch {
          // Locations no disponibles
        }

        setLoading(false);
      } catch (err: any) {
        setError(err.message || "Error al cargar el libro");
        setLoading(false);
      }
    };

    if (bookId && isViewerReady) {
      loadAndRenderBook();
    }

    return () => {
      if (renditionRef.current) {
        renditionRef.current.destroy();
      }
    };
  }, [bookId, isViewerReady]);

  const nextPage = () => renditionRef.current?.next();
  const prevPage = () => renditionRef.current?.prev();

  const navigateToCfi = (cfi: string) => {
    renditionRef.current?.display(cfi);
  };

  // Handler para PDFs
  const handlePDFPageChange = useRef(
    debounce((page: number, total: number) => {
      setCurrentPage(page);
      setTotalPages(total);
      if (page !== lastSavedPageRef.current) {
        saveProgress(bookId, page, total);
        lastSavedPageRef.current = page;
      }
    }, 1000)
  ).current;

  const goToChapter = async (href: string) => {
    if (!renditionRef.current || !epubBookRef.current) return;

    try {
      const resolvedPath = await epubBookRef.current.resolve(href);
      if (!resolvedPath) return;

      const spine = epubBookRef.current.spine;
      let foundIndex = -1;
      let i = 0;

      while (true) {
        const item = spine.get(i);
        if (!item) break;
        if (
          item.href === resolvedPath ||
          item.href.includes(href) ||
          resolvedPath.includes(item.href)
        ) {
          foundIndex = i;
          break;
        }
        i++;
        if (i > 1000) break;
      }

      if (foundIndex >= 0) {
        await renditionRef.current.display(foundIndex);
        setIsTocOpen(false);
      }
    } catch {
      // Error al navegar al capítulo
    }
  };

  // Teclas de flechas
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") nextPage();
      else if (e.key === "ArrowLeft") prevPage();
    };
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, []);

  if (error) {
    const isBookDeleted = error.includes("ya no existe");
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <h2 className="text-xl font-semibold text-destructive">Error</h2>
              <p className="text-muted-foreground">{error}</p>
              {isBookDeleted && (
                <p className="text-sm text-muted-foreground/70">
                  Serás redirigido al inicio en 3 segundos...
                </p>
              )}
              <Button onClick={() => router.push("/dashboard")}>
                Volver al inicio
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const progressPercent =
    totalPages > 0 ? Math.round((currentPage / totalPages) * 100) : 0;

  const bookmarkLabel = book?.title
    ? `${book.title} - Página ${currentPage}`
    : `Página ${currentPage}`;

  return (
    <div className="h-screen w-full bg-background flex flex-col overflow-hidden">
      {/* Overlay de carga */}
      {loading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background">
          <BackgroundBlobs />
          <div className="flex flex-col items-center justify-center gap-6 relative z-10">
            <BookLoadingAnimation />
            <div className="text-center space-y-2">
              <h2 className="text-lg font-semibold text-foreground">
                Abriendo libro
              </h2>
              <p className="text-sm text-muted-foreground animate-pulse">
                Preparando tu lectura...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <ReaderHeader
        book={book}
        loading={loading}
        fileType={fileType}
        isVisible={isHeaderVisible}
        onBack={() => router.push("/dashboard")}
        tableOfContents={tableOfContents}
        isTocOpen={isTocOpen}
        setIsTocOpen={setIsTocOpen}
        onGoToChapter={goToChapter}
        currentPage={currentPage}
        totalPages={totalPages}
        progressPercent={progressPercent}
        onPrevPage={prevPage}
        onNextPage={nextPage}
        onToggleHeader={toggleHeader}
        settingsPanel={
          <ReaderSettingsPanel
            fontSize={fontSize}
            setFontSize={setFontSize}
            fontFamily={fontFamily}
            setFontFamily={setFontFamily}
            pageMode={pageMode}
            setPageMode={setPageMode}
            lineHeight={lineHeight}
            setLineHeight={setLineHeight}
            colorTheme={colorTheme}
            setColorTheme={setColorTheme}
            textAlign={textAlign}
            setTextAlign={setTextAlign}
          />
        }
        searchPanel={
          <SearchPanel
            query={query}
            setQuery={setQuery}
            results={results}
            isSearching={isSearching}
            onSearch={search}
            onClear={clearSearch}
            onNavigate={navigateToCfi}
            open={isSearchOpen}
            onOpenChange={setIsSearchOpen}
          />
        }
        bookmarkPanel={
          <BookmarkPanel
            bookmarks={bookmarks}
            isCurrentBookmarked={isBookmarked(currentCfi)}
            onToggleCurrent={() =>
              toggleBookmark(currentCfi, currentPage, bookmarkLabel)
            }
            onNavigate={navigateToCfi}
            onRemove={removeBookmark}
            open={isBookmarkListOpen}
            onOpenChange={setIsBookmarkListOpen}
          />
        }
      />

      {/* Contenedor del lector */}
      <div className="flex-1 relative overflow-hidden">
        {fileType === "pdf" && pdfData ? (
          <PDFViewer
            file={pdfData}
            onPageChange={handlePDFPageChange}
            initialPage={currentPage}
          />
        ) : (
          <>
            {/* Zonas de click laterales */}
            {!loading && fileType === "epub" && (
              <div
                className="absolute left-0 top-0 bottom-0 w-[35%] z-10 cursor-pointer"
                onClick={prevPage}
              />
            )}
            {!loading && fileType === "epub" && (
              <div
                className="absolute right-0 top-0 bottom-0 w-[35%] z-10 cursor-pointer"
                onClick={nextPage}
              />
            )}
            {/* Floating button to show header when hidden */}
            {!loading && !isHeaderVisible && (
              <Button
                variant="outline"
                size="sm"
                onClick={showHeader}
                className="absolute top-3 right-3 z-20 h-9 w-9 p-0 opacity-70 hover:opacity-100 transition-opacity"
                title="Mostrar barra"
              >
                <Minimize className="h-4 w-4" />
              </Button>
            )}
            <div
              ref={viewerRef}
              className="absolute inset-0"
              style={{ height: "100%", width: "100%" }}
            />
          </>
        )}
      </div>
    </div>
  );
}
