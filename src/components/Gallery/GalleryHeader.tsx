import React, { useEffect, useRef, useState } from "react";
import { ViewMode } from "../../Pages/Gallery";
import { event } from "@tauri-apps/api";


type GalleryHeaderProps = {
    currentViewMode: ViewMode,
    setViewMode: React.Dispatch<React.SetStateAction<ViewMode>>,
    searchQuery: string,
    onSearchChange: (value: string) => void,
    folders: string[],
    activeFolder: string,
    onFolderChange: (folder: string) => void,
}

type ViewModeSelector = {
    viewMode: ViewMode,
    viewName: string
}


const GalleryHeader = ({ 
    currentViewMode, 
    setViewMode,
    searchQuery,
    onSearchChange,
    folders,
    activeFolder,
    onFolderChange
}: GalleryHeaderProps) => {

    const MAX_INLINE_FOLDERS = 2;
    const pinnedFolders = folders.filter((f) => f === "All" || f === "Root");
    const subFolders = folders.filter((f) => f !== "All" && f !== "Root");
    const inlineFolders = [...pinnedFolders, ...subFolders.slice(0, MAX_INLINE_FOLDERS)];
    const overflowFolders = subFolders.slice(MAX_INLINE_FOLDERS);
    const isOverflowActive = overflowFolders.includes(activeFolder);
    const [isMoreOpen, setIsMoreOpen] = useState(false);
    const hasActiveFilters = searchQuery.trim().length > 0 || activeFolder !== "All";
    const dropDownRef = useRef<HTMLDivElement>(null);

    const folderTabClass = (isSelected: boolean) =>
        `inline-flex h-6 shrink-0 items-center pb-0.5 font-mono text-xs font-bold uppercase tracking-wider leading-none transition-colors duration-100 ${isSelected
            ? "text-tangerine-ink"
            : "text-tangerine-ink/55 hover:text-tangerine-ink"
    }`;

    // const filterLinks = ["All", "Root", "Events", "Banners"];
    const viewModes: ViewModeSelector[] = [
        {
            viewMode: "grid",
            viewName: "Grid"
        },
        {
            viewMode: "ratio",
            viewName: "Ratio"
        },
        {
            viewMode: "list",
            viewName: "List"
        },
    ]


    useEffect(() => {
        if (!isMoreOpen) return;

        const handleMouseDown = (event: MouseEvent) => {
            const target  = event.target as Node | null;
            if (dropDownRef.current && target && !dropDownRef.current.contains(target)) {
                setIsMoreOpen(false);
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsMoreOpen(false);
            }
        };

        document.addEventListener("mousedown", handleMouseDown);
        document.addEventListener("keydown", handleKeyDown);
        return (() => {
            document.removeEventListener("mousedown", handleMouseDown);
            document.removeEventListener("keydown", handleKeyDown);
        });
    }, [isMoreOpen]);


    return (
        <div className="items-center grid grid-cols-3 mb-8 py-2 border-tangerine-ink border-b-2">
            <div className="flex items-center gap-2 shrink-0">
                <span className="tag-label">[FIND]</span>
                <input
                    type="text"
                    value={searchQuery}
                    className="bg-transparent border-tangerine-ink/40 focus:border-tangerine-ink border-b focus:outline-none font-mono text-xs"
                    placeholder="Filter by name..."
                    onChange={(e) => onSearchChange(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Escape") onSearchChange("")}}
                />
                {hasActiveFilters && (
                    <button 
                        type = "button"
                        onClick={() => {
                            onSearchChange("");
                            onFolderChange("All");
                        }}
                        className="bg-tangerine-100 hover:bg-tangerine-500 px-2.5 py-1.5 border-2 border-tangerine-ink font-mono font-bold text-[10px] text-tangerine-ink hover:text-tangerine-paper uppercase leading-none transition-colors duration-100 shrink-0"
                    >
                        RESET
                    </button>
                )}
            </div>

            <div className="flex flex-1 justify-center items-center gap-4 min-w-0">
                <nav className="flex items-center gap-4 whitespace-nowrap">
                    {inlineFolders.map((folder) => (
                        <div className="relative" >
                            <button
                                key={folder}
                                type="button"
                                onClick={() => onFolderChange(folder)}
                                className={folderTabClass(folder === activeFolder)}
                            >
                                {folder}
                            </button>
                            <div 
                                className={`bottom-0 left-0 absolute w-full transition-colors duration-100 h-0.5 
                                    ${folder === activeFolder ? "bg-tangerine-500" : "bg-none"}
                                `} 
                            />
                        </div>
                    ))}
                </nav>
                {overflowFolders.length > 0 && (
                    <div className="relative shrink-0">
                        <button
                            type = "button"
                            onClick={() => setIsMoreOpen(prev => !prev)}
                            className={`border-2 px-2 py-1.5 font-mono text-xs font-bold uppercase leading-none ${isOverflowActive
                                ? "border-tangerine-ink bg-tangerine-500 text-tangerine-paper shadow-[2px_2px_0px_#1C0D08]"
                                : "border-tangerine-ink bg-tangerine-100 text-tangerine-ink hover:bg-tangerine-200"
                            }`}
                        >
                            {isOverflowActive ? `${activeFolder} ▾` : `+${overflowFolders.length} ▾`}
                        </button>

                        {isMoreOpen && (
                            <div
                                role="menu"
                                className="right-0 z-30 absolute bg-tangerine-paper shadow-[4px_4px_0px_#1C0D08] mt-1.5 py-1 border-2 border-tangerine-ink min-w-36 max-h-120 overflow-y-auto"
                                ref={dropDownRef}
                            >
                                {overflowFolders.map((folder) => {
                                    const isSelected = folder === activeFolder;
                                    return (
                                        <button
                                            key={folder}
                                            type="button"
                                            role="menuitem"
                                            onClick={() => {
                                                onFolderChange(folder);
                                                setIsMoreOpen(false);
                                            }}
                                            className={`flex w-full items-center justify-between px-2.5 py-1.5 text-left font-mono text-xs font-bold uppercase ${isSelected
                                                ? "bg-tangerine-500 text-tangerine-paper"
                                                : "text-tangerine-ink hover:bg-tangerine-100"
                                            }`}
                                        >
                                            <span className="truncate">{folder}</span>
                                            {isSelected && <span>●</span>}
                                        </button>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="flex justify-end gap-2 shrink-0">
                {viewModes.map((view) => (
                    <button
                        key={view.viewMode}
                        type="button"
                        onClick={() => setViewMode(view.viewMode)}
                        className={`border-2 px-2.5 py-1 font-mono text-xs font-bold uppercase ${currentViewMode === view.viewMode
                                ? "border-tangerine-ink bg-tangerine-500 text-tangerine-paper shadow-[2px_2px_0px_#1C0D08]"
                                : "border-transparent text-tangerine-ink/60 hover:text-tangerine-ink"
                            }`}
                    >
                        {view.viewName}
                    </button>
                ))}
            </div>
        </div>
    )

}

export default GalleryHeader;
