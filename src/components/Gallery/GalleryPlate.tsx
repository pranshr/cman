import { memo, useState, MouseEvent, useRef } from "react";
import type { ViewMode, GalleryPlate } from "../../Pages/Gallery";
import type { CopyFeedback } from "../../hooks/useMultiClickCopy";


export type PlateProps = {
    viewMode: ViewMode;
    plate: GalleryPlate;
    index: number;
    feedback?: CopyFeedback | null;
    onCopyName?: (plate: GalleryPlate) => void;
    onCopyPath?: (plate: GalleryPlate) => void;
    onInspect?: (plate: GalleryPlate) => void;
    onInspectStack?: (plate: GalleryPlate) => void;
};


const Plate = memo(({

    viewMode, plate, index, feedback, onCopyName, onCopyPath, onInspect, onInspectStack

}: PlateProps) => {
    const [hasError, setHasError] = useState(false);
    const nameLabel = feedback?.source === "name" ? feedback.badge : plate.name;
    const pathLabel = feedback?.source === "path" ? feedback.badge : plate.relativePath;
    const singleClickDebounceTime = 220;
    const clickTimerRef = useRef<number | null>(null);

    const imgFallback = (
        <div className="flex justify-center items-center bg-tangerine-200/40 w-full h-full font-mono font-bold text-[10px] text-tangerine-ink/60 uppercase">
            NO IMG
        </div>
    );

    const handleNameClick = (e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        onCopyName?.(plate);
    };

    const handlePathClick = (e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        onCopyPath?.(plate);
    };

    const handleStopDoubleClick = (e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
    };

    const handleInspectClick = (e: MouseEvent<HTMLElement>) => {
        e.stopPropagation();
        if (!onInspect) return;

        if (clickTimerRef.current !== null) {
            window.clearTimeout(clickTimerRef.current);
        }
        clickTimerRef.current = window.setTimeout(() => {
            clickTimerRef.current = null;
            onInspect?.(plate);
        }, singleClickDebounceTime);
    };

    const handleInspectDoubleClick = (e: MouseEvent<HTMLElement>) => {
        console.log("double-click");
        e.stopPropagation();
        if (clickTimerRef.current !== null) {
            window.clearTimeout(clickTimerRef.current);
            clickTimerRef.current = null;
        }
        onInspectStack?.(plate);
    };


    if (viewMode === "list") {
        return (
            <div
                onClick={handleInspectClick}
                onDoubleClick={handleInspectDoubleClick}
                className={`flex items-center gap-4 px-3 py-2 
                    ${index !== 0 ? "border-t-2 border-tangerine-ink" : ""
                }`}
            >
                <span className="text-tangerine-500 tag-label shrink-0">
                    {plate.indexLabel}
                </span>
                <div className="bg-tangerine-200/60 border-2 border-tangerine-ink w-12 h-12 overflow-hidden shrink-0">
                    {hasError ? (
                        imgFallback
                    ) : (
                        <img
                            src={plate.src}
                            alt={plate.name}
                            loading="lazy"
                            decoding="async"
                            onError={() => setHasError(true)}
                            className="w-full h-full object-cover"
                        />
                    )}
                </div>

                <div className="flex flex-col flex-1 min-w-0">
                    <button
                        type="button"
                        onClick={handleNameClick}
                        onDoubleClick={handleStopDoubleClick}
                        className="font-mono font-bold text-sm text-left hover:underline truncate cursor-pointer select-none"
                        title={plate.name}
                    >
                        {nameLabel}
                    </button>
                    <button
                        type="button"
                        onClick={handlePathClick}
                        onDoubleClick={handleStopDoubleClick}
                        className="font-mono text-tangerine-ink/75 hover:text-tangerine-ink text-xs text-left truncate cursor-pointer select-none"
                        title={plate.relativePath}
                    >
                        {pathLabel}
                    </button>
                </div>
                <span className="bg-tangerine-paper px-2 py-0.5 border-2 border-tangerine-ink tag-label shrink-0">
                    {plate.ext}
                </span>
            </div>
        );
    }

    return (
        <article
            onClick={handleInspectClick}
            onDoubleClick={handleInspectDoubleClick}
            className={`flex flex-col border-2 border-tangerine-ink bg-tangerine-50 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[4px_4px_0px_#1C0D08] 
                {viewMode === "ratio" ? "mb-6 break-inside-avoid" : ""
            }`}
        >
            <div className="relative bg-tangerine-100">
                <span className="top-0 left-0 z-10 absolute bg-tangerine-500 px-3 py-1.5 border-tangerine-ink border-r-2 border-b-2 text-tangerine-paper tag-label">
                    {plate.indexLabel}
                </span>
                {hasError ? (
                    <div
                        className={
                            viewMode === "grid" ? "aspect-square w-full" : "flex h-48 w-full"
                        }
                    >
                        {imgFallback}
                    </div>
                ) : (
                    <img
                        src={plate.src}
                        alt={plate.name}
                        loading="lazy"
                        decoding="async"
                        onError={() => setHasError(true)}
                        className={
                            viewMode === "grid"
                                ? "aspect-square w-full object-cover"
                                : "h-auto w-full object-contain"
                        }
                    />
                )}
            </div>
            <div className="flex justify-between items-center gap-2 bg-tangerine-50 px-3 py-2.5 border-tangerine-ink border-t-2">
                <div className="flex flex-col flex-1 min-w-0">
                    <button
                        type="button"
                        onClick={handleNameClick}
                        onDoubleClick={handleStopDoubleClick}
                        className="font-mono font-bold text-left hover:underline truncate cursor-pointer select-none"
                        title={plate.name}
                    >
                        {nameLabel}
                    </button>

                    <button
                        type="button"
                        onClick={handlePathClick}
                        onDoubleClick={handleStopDoubleClick}
                        className="font-mono text-tangerine-500 text-xs text-left hover:underline truncate cursor-pointer select-none"
                        title={plate.relativePath}
                    >
                        {pathLabel}
                    </button>
                </div>
                <span className="bg-tangerine-300 px-3.5 py-1.5 border-2 border-tangerine-ink tag-label shrink-0">
                    {plate.ext}
                </span>
            </div>
        </article>
    );
});

Plate.displayName = "Plate";

export default Plate;
