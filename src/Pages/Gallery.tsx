import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Plate from "../components/Gallery/GalleryPlate";
import GalleryHeader from "../components/Gallery/GalleryHeader";
import { convertFileSrc, invoke } from "@tauri-apps/api/core";
import { UseMultiClickCopy } from "../hooks/useMultiClickCopy";
import PlateInspector, { type InspectorVariant } from "../components/Gallery/GalleryPlateInspector";


export type GalleryProps = {
    isSidebarCollapsed: boolean;
    onToggleSidebar: () => void;
}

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

type PublicImage = {
    name: string;
    relativePath: string;
    absolutePath: string;
}

export type FolderScope =
    | { kind: "all" }
    | { kind: "root" }
    | { kind: "prefix", path: string }  // normalised path
    ;

export type FolderEntry = {
    name: string,   // name of folder - eg: about
    path: string,   // normalised path - eg: img/about
    count: number,  // nummber of plates in current and all subfolders
};


export function normalizeRelativePath(relativePath: string): string {
    return relativePath.replace(/\\/g, "/").replace(/^\/+|\/+$/g, "").trim();
}

export function getDirSegments(relativePath: string) {
    const normalized = normalizeRelativePath(relativePath);
    if (!normalized) return [];
    const parts = normalized.split("/").filter(Boolean);
    return parts.slice(0, -1);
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



const Gallery = ({ isSidebarCollapsed, onToggleSidebar }: GalleryProps) => {

    const [viewMode, setViewMode] = useState<ViewMode>("grid");
    const containerClasses =
        viewMode === "grid" ? "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" :
            viewMode === "ratio" ? "columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3" :
                "border-2 border-tangerine-ink bg-tangerine-50"
        ;

    const [ images, setImages ] = useState<PublicImage[]>([]);
    const [ error, setError ] = useState<string | null>(null);
    const [ isLoading, setIsLoading ] = useState(false);
    const [ query, setQuery ] = useState("");
    const deferredQuery = useDeferredValue(query.trim().toLowerCase());
    const [ isRefreshing, setIsRefreshing ] = useState(false);
    const [ folderScope, setFolderScope ] = useState<FolderScope>({ kind: "all" });
    const [ altOverrides, setAltOverrides ] = useState<Record<string, string>>({});
    const { feedback, copyFileName, triggerPathCopy } = UseMultiClickCopy();
    const altOverridesRef = useRef<Record<string, string>>({});
    const latestRequestId = useRef(0);
    const [ inspectedId, setInspectedId ] = useState<string | null>();
    const [inspectorVariant, setInspectorVariant] = useState<InspectorVariant>("dock");

    const columnCount = 3;
    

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

    const plateIndexById = useMemo(() => {
        const map = new Map<string, number>();
        plates.forEach((plate, idx) => map.set(plate.id, idx))
        return map;
    }, [plates]);

    const folderIndex = useMemo(() => {
        // Sets whether chosen folder has children, a list of all paths ordered in size and a map mapping each path to the number of images in it.
        const allDirs = new Set<string>();
        const subtreeCounts = new Map<string, number>();
        let hasRootFiles = false;

        for (const image of images) {
            const dirPaths = getDirSegments(image.relativePath);
            if (dirPaths.length === 0) {
                hasRootFiles = true;
                continue;
            }

            let acc = "";
            for (const part of dirPaths) {
                acc = acc ? `${acc}/${part}` : part;
                allDirs.add(acc);
                subtreeCounts.set(acc, (subtreeCounts.get(acc) ?? 0) + 1);
            }
        }

        const flatPaths = Array.from(allDirs).sort((a, b) => a.localeCompare(b));
        return { hasRootFiles, flatPaths, subtreeCounts }

    }, [images])

    const currentLevelFolders = useMemo<FolderEntry[]>(() => {
        const prefix = folderScope.kind === 'prefix' ? folderScope.path : "";
        const prefixParts = prefix ? prefix.split("/") : [];
        const directChildren = new Map<string, FolderEntry>()

        for (const dirPath of folderIndex.flatPaths) {
            const paths = dirPath.split('/');
            if (paths.length <= prefixParts.length) continue;
            // skips all paths with lesser length, they don't even go as deep as the current folder, also skips current folder

            const matchesPrefix = prefixParts.every((seg, i) => paths[i] === seg);
            if (!matchesPrefix) continue;   // skip all paths that don't share the exact path as the current folder

            // Only the children of this path are left
            // In the current path, the current folder will have the same number of parents in paths array 
            const childName = paths[prefixParts.length];
            const childPath = prefix ? `${prefix}/${childName}` : childName; // rebuild the name of the child

            if (!directChildren.has(childPath)) {
                // Add this path to the current children
                directChildren.set(childPath, {
                    name: childName,
                    path: childPath,
                    count: folderIndex.subtreeCounts.get(childPath) ?? 0,
                });
            }
        }

        // Return an array of all child paths
        return Array.from(directChildren.values()).sort((a, b) => a.name.localeCompare(b.name));

    }, [folderIndex, folderScope])

    const visiblePlates = useMemo(() => {
        return plates.filter((plate) => {
            if (folderScope.kind === "root") {
                // Check if plate has path length over 0, that means it has prefixes
                const dirPaths = getDirSegments(plate.relativePath);
                if (dirPaths.length > 0) return false;
            } else if (folderScope.kind === "prefix") {
                // Reject plates with prefix not equal to that of folderScope
                const normalized = normalizeRelativePath(plate.relativePath);
                const prefix = `${folderScope.path}/`;
                if (!normalized.startsWith(prefix)) return false;
            }

            if (!deferredQuery) return true; // Return all plates matching path if nothing's been searched
            return (
                plate.relativePath.toLowerCase().includes(deferredQuery) ||
                plate.name.toLowerCase().includes(deferredQuery)
            );
        });
    }, [plates, folderScope, deferredQuery]);

    const ratioColumns = useMemo(() => {
        const cols: GalleryPlate[][] = Array.from({ length: columnCount }, () => [])
        visiblePlates.forEach((plate, i) => {
            cols[i % columnCount].push(plate);
        });
        return cols;
    }, [visiblePlates, columnCount])

    const breadcrumbs = useMemo(() => {
        if (folderScope.kind !== "prefix") return [];
        const parts = folderScope.path.split("/").filter(Boolean);
        return parts.map((segment, idx) => ({
            label: segment,
            path: parts.slice(0, idx + 1).join("/"),
        }))
    }, [folderScope])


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

    const onResetFilters = useCallback(() => {
        setQuery("");
        setFolderScope({ kind: "all" });
    }, [])

    const buildPublicUrl = useCallback((relativePath: string) => {
        const normalized = normalizeRelativePath(relativePath);
        return normalized ? `/images/${normalized}` : "/images";
    }, []);

    const handleCopyName = useCallback(
        (plate: GalleryPlate) => {
            void copyFileName(plate.id, plate.name);
        },
        [copyFileName]
    );

    const handleCopyPath = useCallback(
        (plate: GalleryPlate) => {
            const normalized = normalizeRelativePath(plate.relativePath);
            void triggerPathCopy({
                key: plate.id,
                relativePath: normalized,
                publicUrl: buildPublicUrl(plate.relativePath),
                alt: altOverridesRef.current[plate.id] ?? "",
            });
        },
        [triggerPathCopy, buildPublicUrl]
    );

    const plateProps = useCallback(
        (plate: GalleryPlate) => ({
            feedback: feedback?.key === plate.id ? feedback : null,
            onCopyName: handleCopyName,
            onCopyPath: handleCopyPath,
        }),
        [feedback, handleCopyName, handleCopyPath]
    );


    useEffect(() => {
        fetchImages(false)
    }, [fetchImages]);

    useEffect(() => {
        altOverridesRef.current = altOverrides;
    }, [altOverrides]);

    useEffect(() => {
        if (folderScope.kind === "all") return;

        if (folderScope.kind === "root") {
            if (!folderIndex.hasRootFiles) {
                setFolderScope({ kind: "all" });
            }
            return;
        }

        const targetPath = folderScope.path;
        if (folderIndex.subtreeCounts.has(targetPath)) return;

        const parts = targetPath.split("/");
        while (parts.length > 1) {
            parts.pop();
            const ancestor = parts.join("/");
            if (folderIndex.subtreeCounts.has(ancestor)) {
                setFolderScope({ kind: "prefix", path: ancestor });
                return;
            }
        }

        setFolderScope({ kind: "all" });
    }, [folderIndex, folderScope]);

    const inspectedPlate = useMemo(
        () => (inspectedId ? (plates.find((p) => p.id === inspectedId) ?? null) : null),
        [inspectedId, plates]
    );

    const handleCloseInspector = useCallback(() => {
        setInspectedId(null);
        if (isSidebarCollapsed && inspectorVariant === "dock") onToggleSidebar();
    }, [isSidebarCollapsed, onToggleSidebar, inspectorVariant]);

    const onInspectPlate = useCallback((plate: GalleryPlate) => {
        setInspectorVariant("dock");
        setInspectedId((prev) => {
            if (prev === plate.id && inspectorVariant === "dock") {
                if (isSidebarCollapsed) onToggleSidebar();
                return null;
            }
            if (!isSidebarCollapsed) onToggleSidebar();
            return plate.id;
        });
    }, [inspectorVariant, isSidebarCollapsed, onToggleSidebar]);

    const onInspectPlateStack = useCallback((plate: GalleryPlate) => {
        setInspectedId(plate.id);
        setInspectorVariant("stack");
        if (isSidebarCollapsed) onToggleSidebar();
    }, []);

    const galleryPaddingClass = inspectedPlate && inspectorVariant === "dock" ? "relative pr-95" : "";

    const inspectedIndex = useMemo(
        () => (inspectedId ? visiblePlates.findIndex((p) => p.id === inspectedId) : -1),
        [visiblePlates, inspectedId]
    );

    const handleStepInspector = useCallback(
        (direction: -1 | 1) => {
            if (inspectedIndex === -1) return;
            const nextPlate = visiblePlates[inspectedIndex + direction];
            if (nextPlate) setInspectedId(nextPlate.id);
        },
        [inspectedIndex, visiblePlates]
    );


    return (
        <section
            className={`bg-tangerine-paper p-6 min-h-screen text-tangerine-ink transition-[padding] duration-150 ${galleryPaddingClass}`}
        >
            {/* Masthead */}
            <header className="mx-auto pb-4 border-tangerine-ink border-b-2 max-w-6xl" >
                <div className="flex justify-between items-center gap-4 mb-1" >
                    <nav
                        aria-label="Folder breadcrumbs"
                        className="flex flex-wrap items-center gap-1 font-mono text-tangerine-500 text-xs tag-label"
                    >
                        <span>[DIR]</span>
                        <button
                            type="button"
                            onClick={() => setFolderScope({ kind: "all" })}
                            className="hover:text-tangerine-ink hover:underline underline-offset-2"
                        >
                            public
                        </button>
                        {folderScope.kind === "root" && (
                            <span className="text-tangerine-ink">/ (root)</span>
                        )}
                        {breadcrumbs.map((crumb) => (
                            <span key={crumb.path} className="flex items-center gap-1">
                                <span>/</span>
                                <button
                                    type="button"
                                    onClick={() => setFolderScope({ kind: "prefix", path: crumb.path })}
                                    className="hover:text-tangerine-ink hover:underline underline-offset-2"
                                >
                                    {crumb.label}
                                </button>
                            </span>
                        ))}
                    </nav>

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

                folderScope={folderScope}
                onFolderScopeChange={setFolderScope}
                hasRootFiles={folderIndex.hasRootFiles}
                currentLevelFolders={currentLevelFolders}
                flatFolderPaths={folderIndex.flatPaths}
                subtreeCounts={folderIndex.subtreeCounts}

                onResetFilters={onResetFilters}
            />

            {/* Items */}
            <section className="mx-auto max-w-6xl" >
                {visiblePlates.length === 0 ? (
                    <div className="bg-tangerine-100 p-10 border-2 border-tangerine-ink text-center">
                        <p className="mb-2 text-tangerine-500 text-xl! tag-label">EMPTY</p>
                        <p className="font-mono font-semibold text-2xl uppercase">No plates in this view</p>
                    </div>
                ) : viewMode === "ratio" ? (
                    <div className="items-start gap-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                        {ratioColumns.map((colPlates, colIdx) => (
                            <div key={colIdx} className="flex flex-col gap-6 min-w-0">
                                {colPlates.map((plate) => {
                                    const originalIndex = plateIndexById.get(plate.id) ?? 0;
                                    return (
                                        <Plate
                                            key={plate.id}
                                            viewMode="ratio"
                                            plate={plate}
                                            index={originalIndex}
                                            onInspect={onInspectPlate}
                                            onInspectStack={onInspectPlateStack}
                                            {...plateProps(plate)}
                                        />
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className={containerClasses}>
                        {visiblePlates.map((plate, idx) => (
                            <Plate
                                key={plate.id}
                                viewMode={viewMode}
                                plate={plate}
                                index={idx}
                                onInspect={onInspectPlate}
                                onInspectStack={onInspectPlateStack}
                                {...plateProps(plate)}
                            />
                        ))}
                    </div>
                )}
            </section>

            <PlateInspector
                plate={inspectedPlate}
                variant={inspectorVariant}
                onVariantChange={setInspectorVariant}
                publicUrl={inspectedPlate ? buildPublicUrl(inspectedPlate.relativePath) : ""}
                altText={inspectedPlate ? altOverrides[inspectedPlate.id] ?? "" : ""}
                onAltTextChange={(nextAlt) => {
                    if (!inspectedPlate) return;
                    setAltOverrides((prev) => ({ ...prev, [inspectedPlate.id]: nextAlt }));
                }}
                feedback={inspectedPlate && feedback?.key === inspectedPlate.id ? feedback : null}
                onCopyName={handleCopyName}
                onCopyPath={handleCopyPath}
                onClose={handleCloseInspector}
                hasPrev={inspectedIndex > 0}
                hasNext={inspectedIndex !== -1 && inspectedIndex < visiblePlates.length - 1}
                onStep={handleStepInspector}
            />
        </section>
    );
};

export default Gallery;
