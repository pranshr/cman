import { useEffect } from "react";
import type { CopyFeedback } from "../../hooks/useMultiClickCopy";
import type { GalleryPlate } from "../../Pages/Gallery";


export type InspectorVariant = "dock" | "stack";

export type PlateInspectorProps = {
    plate: GalleryPlate | null;
    variant: InspectorVariant;
    onVariantChange: (next: InspectorVariant) => void;
    publicUrl: string;
    altText: string;
    onAltTextChange: (nextAlt: string) => void;
    feedback?: CopyFeedback | null;
    onCopyName: (plate: GalleryPlate) => void;
    onCopyPath: (plate: GalleryPlate) => void;
    onClose: () => void;
    hasPrev?: boolean;
    hasNext?: boolean;
    onStep?: (direction: -1 | 1) => void;
};

function escapeHtmlAttr(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}


const PlateInspector = ({
    plate,
    variant,
    onVariantChange,
    publicUrl,
    altText,
    onAltTextChange,
    feedback,
    onCopyName,
    onCopyPath,
    onClose,
    hasPrev = false,
    hasNext = false,
    onStep,

}: PlateInspectorProps) => {

    useEffect(() => {
        if (!plate) return;

        const onKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement | null;
            const isTyping =
                target?.tagName === "INPUT" ||
                target?.tagName === "TEXTAREA" ||
                target?.isContentEditable;

            if (e.key === "Escape") {
                onClose();
                return;
            }
            if (isTyping || !onStep) return;

            if (e.key === "ArrowLeft" && hasPrev) {
                e.preventDefault();
                onStep(-1);
            } else if (e.key === "ArrowRight" && hasNext) {
                e.preventDefault();
                onStep(1);
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [plate, onClose, onStep, hasPrev, hasNext]);

    if (!plate) return null;

    const imgSnippet = `<img src="${escapeHtmlAttr(publicUrl)}" alt="${escapeHtmlAttr(altText)}" />`;
    const asideClasses = variant === "stack"
        ? "fixed inset-y-0 right-0 z-40 flex h-screen w-full max-w-6xl flex-col overflow-hidden border-l-2 border-tangerine-ink bg-tangerine-50 font-mono text-xs text-tangerine-ink"
        : "fixed top-0 right-0 z-30 flex h-screen w-89 max-w-full flex-col border-l-2 border-tangerine-ink bg-tangerine-50 font-mono text-xs text-tangerine-ink"
    ;

    
    return (
        <aside aria-label="Plate inspector" className={asideClasses}>
            <div className="flex justify-between items-center gap-2 px-4 py-3 border-tangerine-ink border-b-2">
                <div className="min-w-0">
                    <div className="text-[10px] text-tangerine-500 tag-label">
                        PLATE {plate.indexLabel}
                    </div>
                    <h2 className="font-bold text-sm truncate" title={plate.name}>
                        {plate.name}
                    </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <div className="flex bg-tangerine-paper border-2 border-tangerine-ink">
                        <button
                            type="button"
                            onClick={() => onVariantChange("dock")}
                            className={`px-2 py-1 font-bold text-[10px] uppercase ${variant === "dock"
                                    ? "bg-tangerine-ink text-tangerine-paper"
                                    : "text-tangerine-ink hover:bg-tangerine-100"
                                }`}
                        >
                            Dock
                        </button>
                        <button
                            type="button"
                            onClick={() => onVariantChange("stack")}
                            className={`border-l-2 border-tangerine-ink px-2 py-1 font-bold text-[10px] uppercase ${variant === "stack"
                                    ? "bg-tangerine-ink text-tangerine-paper"
                                    : "text-tangerine-ink hover:bg-tangerine-100"
                                }`}
                        >
                            Stack
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="bg-tangerine-paper hover:bg-tangerine-500 shadow-[2px_2px_0px_#1C0D08] px-2.5 py-1 border-2 border-tangerine-ink font-bold text-[11px] hover:text-tangerine-paper uppercase"
                    >
                        Close
                    </button>
                </div>
            </div>

            <div
                className={`min-h-0 flex-1 overflow-y-auto p-4 ${variant === "stack"
                        ? "mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"
                        : "flex flex-col justify-between space-y-4"
                    }`}
            >
                <div className="relative flex justify-center items-center bg-tangerine-100 p-3 pb-12 border-2 border-tangerine-ink min-h-64">
                    <img
                        key={`${plate.id}-${variant}`}
                        src={plate.src}
                        alt={altText || plate.name}
                        decoding="async"
                        className={
                            variant === "stack"
                                ? "max-h-[70vh] w-full object-contain"
                                : "max-h-64 w-full object-contain"
                        }
                    />

                    {onStep && (
                        <div className="bottom-2.5 absolute inset-x-2.5 flex justify-between items-center gap-2 pointer-events-none">
                            <button
                                type="button"
                                disabled={!hasPrev}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onStep(-1);
                                }}
                                aria-label="Previous plate"
                                className="bg-tangerine-paper/95 hover:bg-tangerine-500 disabled:opacity-40 shadow-[2px_2px_0px_#1C0D08] px-2.5 py-1 border-2 border-tangerine-ink font-bold text-[10px] hover:text-tangerine-paper uppercase pointer-events-auto"
                            >
                                ← Prev
                            </button>
                            <button
                                type="button"
                                disabled={!hasNext}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onStep(1);
                                }}
                                aria-label="Next plate"
                                className="bg-tangerine-paper/95 hover:bg-tangerine-500 disabled:opacity-40 shadow-[2px_2px_0px_#1C0D08] px-2.5 py-1 border-2 border-tangerine-ink font-bold text-[10px] hover:text-tangerine-paper uppercase pointer-events-auto"
                            >
                                Next →
                            </button>
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                    {/* Metadata, alt input, live snippet, and copy buttons stay unchanged */}
                    <dl className="space-y-1.5 bg-tangerine-paper p-3 border-2 border-tangerine-ink text-[11px]">
                        <div className="flex justify-between gap-2">
                            <dt className="text-tangerine-ink/70 uppercase">Folder</dt>
                            <dd className="font-bold truncate">{plate.folder}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                            <dt className="text-tangerine-ink/70 uppercase">Format</dt>
                            <dd className="font-bold">{plate.ext}</dd>
                        </div>
                        <div className="pt-2">
                            <dt className="text-tangerine-ink/70 uppercase">Relative Path</dt>
                            <dd className="mt-0.5 font-bold break-all">{plate.relativePath}</dd>
                        </div>
                        <div className="pt-1">
                            <dt className="text-tangerine-ink/70 uppercase">Public URL</dt>
                            <dd className="mt-0.5 break-all">{publicUrl}</dd>
                        </div>
                    </dl>

                    <label className="block space-y-1">
                        <span className="block font-bold text-[10px] uppercase">
                            Alt text (used for Level 3 snippet)
                        </span>
                        <input
                            type="text"
                            value={altText}
                            onChange={(e) => onAltTextChange(e.target.value)}
                            placeholder="Describe this plate..."
                            className="bg-tangerine-paper px-2.5 py-1.5 border-2 border-tangerine-ink focus:outline-none w-full text-xs"
                        />
                    </label>

                    <div className="space-y-1">
                        <span className="block font-bold text-[10px] uppercase">Live img snippet</span>
                        <pre className="bg-tangerine-paper p-2.5 border-2 border-tangerine-ink overflow-x-auto text-[11px] leading-snug">
                            {imgSnippet}
                        </pre>
                    </div>

                    <div className="gap-2 grid grid-cols-2 pt-1">
                        <button
                            type="button"
                            onClick={() => onCopyName(plate)}
                            className="bg-tangerine-paper hover:bg-tangerine-500 shadow-[2px_2px_0px_#1C0D08] px-2.5 py-2 border-2 border-tangerine-ink font-bold text-[11px] hover:text-tangerine-paper uppercase"
                        >
                            {feedback?.source === "name" ? feedback.badge : "Copy Name"}
                        </button>
                        <button
                            type="button"
                            onClick={() => onCopyPath(plate)}
                            className="bg-tangerine-paper hover:bg-tangerine-500 shadow-[2px_2px_0px_#1C0D08] px-2.5 py-2 border-2 border-tangerine-ink font-bold text-[11px] hover:text-tangerine-paper uppercase"
                        >
                            {feedback?.source === "path" ? feedback.badge : "Cycle Path"}
                        </button>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default PlateInspector;
