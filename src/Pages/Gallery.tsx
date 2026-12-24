import { useDeferredValue, useEffect, useMemo, useState } from "react";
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

    const [ viewMode, setViewMode ] = useState<ViewMode>("list");

    const containerClasses =
        viewMode === "grid" ?   "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" :
        viewMode === "ratio" ?  "columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3" :
        "border-2 border-tangerine-ink bg-tangerine-50"
    ;

    const [ images, setImages ] = useState<PublicImage[]>([]);
    const [ error, setError ] = useState<string | null>(null);
    const [ isLoading, setIsLoading ] = useState(true);
    const [ query, setQuery ] = useState("");
    const [ activeFolder, setActiveFolder ] = useState("All");
    const deferredQuery = useDeferredValue(query.trim().toLowerCase());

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


    useEffect(() => {
        let active = true;

        invoke<PublicImage[]>("list_public_images")
            .then((result) => {
                if (active) return;
                setImages(result);
                setError(null);
            })
            .catch((err) => {
                if (active) return;
                setError(err)
            })
            .finally(() => {
                if (active) setIsLoading(false);
            })

        return () => {
            active = false;
        }
    }, []);


    return (
        <section className="bg-tangerine-paper p-6 min-h-screen text-tangerine-ink">
            {/* Masthead */}
            <header className="mx-auto pb-4 border-tangerine-ink border-b-2 max-w-6xl" >
                <div className="flex justify-between items-center mb-1" >
                    <span className="text-tangerine-500 tag-label">[DIR] public/images</span>
                    <span className="bg-tangerine-300 shadow-[2px_2px_0px_#1C0D08] px-2.5 py-0.5 border-2 border-tangerine-ink font-mono font-bold text-[11px] text-tangerine-paper uppercase">
                        {visiblePlates.length} Plates
                    </span>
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
                {plates.length === 0 ? (
                    <div className="bg-tangerine-100 p-10 border-2 border-tangerine-ink text-center">
                        <p className="mb-2 text-tangerine-500 text-xl! tag-label">EMPTY</p>
                        <p className="font-mono font-semibold text-2xl uppercase">No plates in this view</p>
                    </div>
                ) : (
                    <div className={containerClasses}>
                        {visiblePlates.map((plate, idx) => (
                            <Plate 
                                key={plate.id} 
                                viewMode={viewMode} 
                                plate={plate} 
                                index={idx} 
                            />
                        ))}
                    </div>
                )} 
            </section>

        </section>
    )

}

export default Gallery;