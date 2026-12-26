import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FolderEntry, FolderScope, ViewMode } from "../../Pages/Gallery";


type GalleryHeaderProps = {
    currentViewMode: ViewMode,
    setViewMode: (mode: ViewMode) => void,

    searchQuery: string,
    onSearchChange: (value: string) => void,

    folderScope: FolderScope, 
    onFolderScopeChange: (value: FolderScope) => void, 
    hasRootFiles: boolean, 
    currentLevelFolders: FolderEntry[], 
    flatFolderPaths: string[] , 
    subtreeCounts: Map<string, number>, 
    
    onResetFilters: () => void,
};

type ViewModeSelector = {
    viewMode: ViewMode,
    viewName: string
};

type JumpRow = {
    path: string,
    label: string,
    count: number,
    section: "current" | "jump"
};


const GalleryHeader = ({ 
    currentViewMode,
    setViewMode,
    searchQuery,
    onSearchChange,
    folderScope,
    onFolderScopeChange,
    hasRootFiles,
    currentLevelFolders,
    flatFolderPaths,
    subtreeCounts,
    onResetFilters, 
}: GalleryHeaderProps) => {

    const MAX_INLINE_FOLDERS = 2;
    const inlineFolders = currentLevelFolders.slice(0, MAX_INLINE_FOLDERS);
    const overflowCount = Math.max(0, currentLevelFolders.length - MAX_INLINE_FOLDERS);
    const isAllActive = folderScope.kind === "all";
    const isRootActive =  folderScope.kind === "root";

    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const [popoverQuery, setPopoverQuery] = useState("");
    const [highlightedIndex, setHighlightedIndex] = useState(0);
    const popoverWrapperRef = useRef<HTMLDivElement>(null);
    const triggerBtnRef = useRef<HTMLButtonElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const rowRefs = useRef(new Map());
    
    const hasActiveFilters = searchQuery.trim().length > 0 || folderScope.kind !== "all";

    const folderTabClass = (isSelected: boolean) =>
        `inline-flex h-6 shrink-0 items-center pb-0.5 font-mono text-xs font-bold uppercase tracking-wider leading-none transition-colors duration-100 ${isSelected
            ? "text-tangerine-ink"
            : "text-tangerine-ink/55 hover:text-tangerine-ink"
    }`;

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


    const closePopover = useCallback((restoreFocus = false) => {
        rowRefs.current.clear();
        setIsPopoverOpen(false);
        setPopoverQuery("");
        setHighlightedIndex(0);
        if (restoreFocus) {
            requestAnimationFrame(() => triggerBtnRef.current?.focus());
        }
    }, []);

    const openPopover = useCallback(() => { // Direct Children
        setPopoverQuery("");
        setHighlightedIndex(0);
        setIsPopoverOpen(true);
        requestAnimationFrame(() => searchInputRef.current?.focus());
    }, []);

    const normalizedPopoverQuery = popoverQuery.trim().toLowerCase();

    const overflowFolders = useMemo(() => {
        const rest = currentLevelFolders.slice(MAX_INLINE_FOLDERS);
        if (!normalizedPopoverQuery) return rest;
        return rest.filter((entry) => (
            entry.name.toLowerCase().includes(normalizedPopoverQuery) ||
            entry.path.toLowerCase().includes(normalizedPopoverQuery)
        ));
    }, [currentLevelFolders, normalizedPopoverQuery])

    const jumpPaths = useMemo(() => { // A subset of all paths, which can be jumped directly to
        const currentInlinePaths = new Set(
            currentLevelFolders.slice(0, MAX_INLINE_FOLDERS).map((e) => e.path)
        )
        const candidates = flatFolderPaths.filter((path) => !currentInlinePaths.has(path));
        if (!normalizedPopoverQuery) return candidates.slice(0, 25);
        return candidates
            .filter((path) => path.toLowerCase().includes(normalizedPopoverQuery))
            .slice(0, 35)
        ;
    }, [flatFolderPaths, normalizedPopoverQuery, currentLevelFolders]);

    const visibleRows = useMemo<JumpRow[]>(() => { // Actual rows to use in the dropdown
        const currentRows: JumpRow[] = overflowFolders.map((entry) => ({
            path: entry.path,
            label: entry.name,
            count: entry.count,
            section: "current",
        }));

        const currentPathSet = new Set(currentRows.map((r) => r.path));
        const jumpRows: JumpRow[] = jumpPaths
            .filter((path) => !currentPathSet.has(path))
            .map((path) => ({
                path,
                label: path,
                count: subtreeCounts.get(path) ?? 0,
                section: "jump"
            }))
        ;

        return [...currentRows, ...jumpRows];
    }, [overflowFolders, jumpPaths, subtreeCounts]);

    const selectFolderPaths = useCallback(
        (path: string) => {
            onFolderScopeChange({ kind: "prefix", path });
            closePopover(false);
        }, 
        [onFolderScopeChange, closePopover]
    )


    useEffect(() => {
        if (!isPopoverOpen) return;

        const handleMouseDown = (event: MouseEvent) => {
            if (
                popoverWrapperRef.current && 
                !popoverWrapperRef.current.contains(event.target as Node)) 
            {
                closePopover(false);
            }
        };

        document.addEventListener("mousedown", handleMouseDown);
        return () => document.removeEventListener("mousedown", handleMouseDown);
    }, [isPopoverOpen, closePopover])

    useEffect(() => {
        if (!isPopoverOpen || visibleRows.length === 0) return;
        const activeRow = rowRefs.current.get(highlightedIndex);
        activeRow?.scrollIntoView({ block: "nearest" });

    }, [isPopoverOpen, highlightedIndex, visibleRows.length])

    const handlePopoverKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Escape") {
            e.preventDefault();
            closePopover(true);
            return;
        }

        if (visibleRows.length === 0) return;
        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                setHighlightedIndex((prev) => (prev + 1) % visibleRows.length);
                break;

            case "ArrowUp":
                e.preventDefault();
                setHighlightedIndex((prev) => (prev - 1 + visibleRows.length) % visibleRows.length);
                break;

            case "Enter": 
                e.preventDefault();
                const target = visibleRows[highlightedIndex] ?? visibleRows[0];
                if (target) {
                    selectFolderPaths(target.path);
                }
                break;
        };
    };
        

    return (
        <div className="items-center grid grid-cols-3 mx-auto mb-8 py-2 border-tangerine-ink border-b-2 max-w-6xl">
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
                        onClick={onResetFilters}
                        className="bg-tangerine-100 hover:bg-tangerine-500 px-2.5 py-1.5 border-2 border-tangerine-ink font-mono font-bold text-[10px] text-tangerine-ink hover:text-tangerine-paper uppercase leading-none transition-colors duration-100 shrink-0"
                    >
                        RESET
                    </button>
                )}
            </div>

            <div className="flex flex-1 justify-center items-center gap-4 min-w-0 max-w-1/3">
                <nav className="flex items-center gap-4 whitespace-nowrap">
                    <div className="relative" >
                        <button
                            type="button"
                            onClick={() => onFolderScopeChange({ kind: "all" })}
                            className={folderTabClass(isAllActive)}
                        >
                            All
                        </button>
                        <div
                            className={`bottom-0 left-0 absolute w-full transition-colors duration-100 h-0.5 
                                ${isAllActive ? "bg-tangerine-500" : "bg-none"}
                            `}
                        />
                    </div>
                    
                    {hasRootFiles && (
                        <div className="relative" >
                            <button
                                type="button"
                                onClick={() => onFolderScopeChange({ kind: "root" })}
                                className={folderTabClass(isRootActive)}
                            >
                                Root
                            </button>
                            <div
                                className={`bottom-0 left-0 absolute w-full transition-colors duration-100 h-0.5 
                                    ${isRootActive ? "bg-tangerine-500" : "bg-none"}
                                `}
                            />
                        </div>
                    )}

                    {inlineFolders.map((entry) => {
                        const isActive = folderScope.kind === "prefix" && folderScope.path === entry.path;
                        return (
                            <div key={entry.path} className="relative" >
                                <button
                                    type="button"
                                    onClick={() => onFolderScopeChange({ kind: "prefix", path: entry.path })}
                                    className={folderTabClass(isActive)}
                                >
                                    {entry.name}
                                </button>
                                <div
                                    className={`bottom-0 left-0 absolute w-full transition-colors duration-100 h-0.5 
                                    ${isActive ? "bg-tangerine-500" : "bg-none"}
                                `}
                                />
                            </div>
                        )
                    })}
                </nav>
                {(overflowCount > 0 || flatFolderPaths.length > 0) && (
                    <div ref={popoverWrapperRef} className="relative shrink-0">
                        <button
                            ref={triggerBtnRef}
                            type = "button"
                            onClick={() => isPopoverOpen ? closePopover(false) : openPopover()}
                            className={`border-2 px-2 py-1.5 font-mono text-xs font-bold uppercase leading-none ${isPopoverOpen
                                ? "border-tangerine-ink bg-tangerine-500 text-tangerine-paper shadow-[2px_2px_0px_#1C0D08]"
                                : "border-tangerine-ink bg-tangerine-100 text-tangerine-ink hover:bg-tangerine-200"
                            }`}
                        >
                            {overflowCount > 0 ? `+${overflowCount} ▾` : "JUMP ▾"}
                        </button>

                        {isPopoverOpen && (
                            <div
                                role="menu"
                                className="right-0 z-30 absolute bg-tangerine-paper shadow-[4px_4px_0px_#1C0D08] mt-1.5 pb-1 border-2 border-tangerine-ink min-w-72 max-h-120 overflow-y-auto"
                            >
                                <input
                                    ref={searchInputRef}
                                    type="text"
                                    value={popoverQuery}
                                    onChange={((e) => {
                                        setPopoverQuery(e.target.value);
                                        rowRefs.current.clear();
                                        setHighlightedIndex(0);
                                    })}
                                    onKeyDown={handlePopoverKeyDown}
                                    placeholder="Filter folders or paths..."
                                    className="bg-tangerine-paper px-2.5 py-1.5 border-tangerine-ink border-b-2 focus:outline-none w-full font-mono text-tangerine-ink text-xs"
                                />
                                <div className="divide-y divide-tangerine-ink/20 max-h-72 overflow-y-auto">
                                    {visibleRows.length === 0 ? (
                                        <div className="px-3 py-4 font-mono text-tangerine-500 text-xs uppercase">
                                            NO MATCH
                                        </div>
                                    ) : (
                                        <>
                                            {visibleRows.some((r) => r.section === "current") && (
                                                <div className="py-1">
                                                    <div className="px-3 py-1 font-mono font-bold text-tangerine-500 text-xs uppercase tracking-wider">
                                                        Current Level
                                                    </div>
                                                    {visibleRows.map((row, idx) => 
                                                        row.section === "current" ? (
                                                            <button
                                                                ref={(el) => {
                                                                    el ? rowRefs.current.set(idx, el) : rowRefs.current.delete(el)
                                                                }}
                                                                key={`current:${row.path}`}
                                                                type="button"
                                                                onMouseEnter={() => setHighlightedIndex(idx)}
                                                                onClick={() => selectFolderPaths(row.path)}
                                                                className={`w-full px-3 py-1.5 flex items-center justify-between text-left font-mono text-xs ${highlightedIndex === idx
                                                                    ? "bg-tangerine-ink text-tangerine-paper"
                                                                    : "hover:bg-tangerine-100 text-tangerine-ink"
                                                                }`}
                                                            >
                                                                <span className="truncate">{row.label}</span>
                                                                <span className="opacity-75 ml-2 shrink-0">{row.count}</span>
                                                            </button>
                                                        ) : null 
                                                    )}
                                                </div>
                                            )}

                                            {visibleRows.some((r) => r.section === 'jump') && (
                                                <div className="py-1">
                                                    <div className="px-3 py-1 font-mono font-bold text-tangerine-500 text-xs uppercase tracking-wider">
                                                        Jump to Path
                                                    </div>
                                                    {visibleRows.map((row, idx) =>
                                                        row.section === "jump" ? (
                                                            <button
                                                                ref={(el) => {
                                                                    el ? rowRefs.current.set(idx, el) : rowRefs.current.delete(el)
                                                                }}
                                                                key={`jump:${row.path}`}
                                                                type="button"
                                                                onMouseEnter={() => setHighlightedIndex(idx)}
                                                                onClick={() => selectFolderPaths(row.path)}
                                                                className={`w-full px-3 py-1.5 flex items-center justify-between text-left font-mono text-xs ${highlightedIndex === idx
                                                                    ? "bg-tangerine-ink text-tangerine-paper"
                                                                    : "hover:bg-tangerine-100 text-tangerine-ink"
                                                                    }`}
                                                            >
                                                                <span className="truncate">{row.label}</span>
                                                                <span className="opacity-75 ml-2 shrink-0">{row.count}</span>
                                                            </button>
                                                        ) : null
                                                    )}
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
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
