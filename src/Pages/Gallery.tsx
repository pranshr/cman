import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Plate from "../components/Gallery/Plate";
import GalleryHeader from "../components/Gallery/GalleryHeader";
import { convertFileSrc, invoke } from "@tauri-apps/api/core";


export type ViewMode = "grid" | "ratio" | "list";

export type GalleryPlate = {
    id: string;
    indexLabel: string;
    name: string;
    relativePath: string;
    ext: string;
    folder: string,
    src: string
};

// const PLACEHOLDER_PLATES: GalleryPlate[] = [
//     { id: "1", indexLabel: "01", name: "hero-banner.jpg", relativePath: "banners/hero-banner.jpg", ext: "JPG" },
//     { id: "2", indexLabel: "02", name: "autumn-fair.png", relativePath: "events/autumn-fair.png", ext: "PNG" },
//     { id: "3", indexLabel: "03", name: "poster-tall.webp", relativePath: "posters/poster-tall.webp", ext: "WEBP" },
//     { id: "4", indexLabel: "04", name: "front-gate.jpg", relativePath: "front-gate.jpg", ext: "JPG" },
// ];

type PublicImage = {
    name: string;
    relativePath: string;
    absolutePath: string;
}


export function getFolderSegment(relativePath: string): string {
    const normalized = relativePath.replace(/\\/g, "/").replace(/^\/+/, "");
    const slashIndex = normalized.indexOf("/");
    if (slashIndex === -1) return "Root";
    const segment = normalized.slice(0, slashIndex).trim();
    return segment || "Root";
}

export function getExtensionBadge(name: string): string {
    const dotIndex = name.lastIndexOf(".");
    if (dotIndex === -1) return "IMG";
    return name.slice(dotIndex + 1).toUpperCase() || "IMG";
}


const Gallery = () => {

    const [ viewMode, setViewMode ] = useState<ViewMode>("grid");
    const containerClasses =
        viewMode === "grid" ?   "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" :
        viewMode === "ratio" ?  "columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3" :
        "border-2 border-tangerine-ink bg-tangerine-50"
    ;

    const [ images, setImages ] = useState<PublicImage[]>([]);
    const [ error, setError ] = useState<string | null>(null);
    const [ isLoading, setIsLoading ] = useState(false);
    const [ query, setQuery ] = useState("");
    const [ activeFolder, setActiveFolder ] = useState("All");
    const deferredQuery = useDeferredValue(query.trim().toLowerCase());
    const [ isRefreshing, setIsRefreshing ] = useState(false);
    const latestRequestId = useRef(0)

    const columnCount = 3;

    const folders = useMemo(() => {
        const set = new Set<string>(["Root"]);
        for (const image of images) {
            set.add(getFolderSegment(image.relativePath));
        }
        return ["All", ...Array.from(set)]

    }, [images])

    const plates = useMemo<GalleryPlate[]>(() =>
        images.map((img, idx) => ({
            id: img.relativePath,
            indexLabel: String(idx + 1).padStart(2, "0"),
            name: img.name,
            relativePath: img.relativePath,
            ext: getExtensionBadge(img.name),
            folder: getFolderSegment(img.relativePath),
            src: convertFileSrc(img.absolutePath),
        })
    ), [images]);

    const visiblePlates = useMemo(() => {
        return plates.filter((plate) => {
            const matchesFolder = activeFolder === "All" || plate.folder === activeFolder;
            if (!matchesFolder) return false;
            if (!deferredQuery) return true;

            return (
                plate.name.toLowerCase().includes(deferredQuery) ||
                plate.relativePath.toLowerCase().includes(deferredQuery)
            );
        })
    }, [plates, activeFolder, deferredQuery]);

    const ratioColumns = useMemo(() => {
        const cols: GalleryPlate[][] = Array.from({ length: columnCount }, () => [])
        visiblePlates.forEach((plate, i) => {
            cols[i % columnCount].push(plate);
        });
        return cols;
    }, [visiblePlates, columnCount])


    const fetchImages = useCallback((isManualRefresh = false) => {
        const requestId = ++latestRequestId.current;

        if (isManualRefresh) {
            setIsRefreshing(true);
        } else {
            setIsLoading(true);
        }

        invoke<PublicImage[]>("list_public_images")
            .then((result) => {
                if (requestId !== latestRequestId.current) return;
                setImages(result);
                setError(null);
            })
            .catch((err) => {
                if (requestId !== latestRequestId.current) return;
                setError(String(err))
            })
            .finally(() => {
                if (requestId === latestRequestId.current) {
                    setIsLoading(false);
                    setIsRefreshing(false);
                }
            })
    }, []);

    const onRefresh = () => fetchImages(true)


    useEffect(() => {
        fetchImages(false)
    }, [fetchImages]);


    return (
        <section className="bg-tangerine-paper p-6 min-h-screen text-tangerine-ink">
            {/* Masthead */}
            <header className="mx-auto pb-4 border-tangerine-ink border-b-2 max-w-6xl" >
                <div className="flex justify-between items-center mb-1" >
                    <span className="text-tangerine-500 tag-label">
                        [DIR] public/images{(activeFolder === "All" || activeFolder === "Root") ? "" : "/" + activeFolder}
                    </span>
                    
                    <div className="flex items-center gap-2" >
                        <button
                            type="button"
                            onClick={onRefresh}
                            disabled={isRefreshing || isLoading}
                            aria-label="Refresh public images"
                            className="bg-tangerine-paper disabled:opacity-50 shadow-[2px_2px_0px_#1C0D08] px-2.5 py-0.5 border-2 border-tangerine-ink font-mono font-bold text-[11px] text-tangerine-ink uppercase transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 duration-100"
                        >
                            {isRefreshing ? "SYNC..." : "REFRESH"}
                        </button>
                        <span className="bg-tangerine-300 shadow-[2px_2px_0px_#1C0D08] px-2.5 py-0.5 border-2 border-tangerine-ink font-mono font-bold text-[11px] text-tangerine-paper uppercase">
                            {isLoading ? "Loading..." : `${visiblePlates.length} Plates`} 
                        </span>
                    </div>
                </div>
                <h1 className="font-display font-semibold text-5xl">
                    Public Folder Gallery
                </h1>
            </header>

            {error && (
                <p className="bg-tangerine-500 shadow-[4px_4px_0px_#1C0D08] mx-auto mb-6 px-4 py-2 border-2 border-tangerine-ink max-w-6xl font-mono font-bold text-tangerine-paper text-sm">
                    ERR: {error}
                </p>
            )}

            {/* Options Bar */}
            <GalleryHeader 
                currentViewMode={viewMode} 
                setViewMode={setViewMode} 
                
                searchQuery={query}
                onSearchChange={setQuery}
                
                folders={folders}
                activeFolder={activeFolder}
                onFolderChange={setActiveFolder}
            />

            {/* Items */}
            <section>
                {visiblePlates.length === 0 ? (
                    <div className="bg-tangerine-100 p-10 border-2 border-tangerine-ink text-center">
                        <p className="mb-2 text-tangerine-500 text-xl! tag-label">EMPTY</p>
                        <p className="font-mono font-semibold text-2xl uppercase">No plates in this view</p>
                    </div>
                ) : ( viewMode === "ratio" ? (
                    <div className="items-start gap-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                        {ratioColumns.map((colPlates, colIdx) => (
                            <div key={colIdx} className="flex flex-col gap-6 min-w-0">
                                {colPlates.map((plate) => {
                                    const originalIndex = plates.findIndex((p) => p.id === plate.id);
                                    return (
                                        <Plate
                                            key={plate.id}
                                            viewMode="ratio"
                                            plate={plate}
                                            index={originalIndex === -1 ? 0 : originalIndex}
                                        />
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className={containerClasses}>
                        {visiblePlates.map((plate, idx) => (
                            <Plate key={plate.id} viewMode={viewMode} plate={plate} index={idx} />
                        ))}
                    </div>
                ))} 
            </section>
        </section>
    )

}

export default Gallery;