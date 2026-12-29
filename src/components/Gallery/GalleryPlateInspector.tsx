import { useEffect } from "react";
import { CopyFeedback } from "../../hooks/useMultiClickCopy";
import { GalleryPlate } from "../../Pages/Gallery"

export type PlateInspectorProps = {
    plate: GalleryPlate | null;
    publicUrl: string;
    altText: string;
    onAltTextChange: (nextAlt: string) => void;
    feedback?: CopyFeedback | null;
    onCopyName: (plate: GalleryPlate) => void;
    onCopyPath: (plate: GalleryPlate) => void;
    onClose: () => void;
}


function escapeHtmlAttr(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}


const PlateInspector = ({
    plate,
    publicUrl,
    altText,
    onAltTextChange,
    feedback,
    onCopyName,
    onCopyPath,
    onClose,
}: PlateInspectorProps) => {
    
    useEffect(() => {
        if (!plate) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        }
        window.addEventListener('keydown', onKeyDown);
        return window.removeEventListener('keydown', onKeyDown);

    }, [plate, onClose]);

    useEffect(() => {
        if (!plate) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [plate, onClose]);
    

    if (!plate) return;
    const imgSnippet = `<img src="${escapeHtmlAttr(publicUrl)}" alt="${escapeHtmlAttr(altText)}" />`;

    return (
        <aside
            aria-label="Plate inspector"
            className="top-0 right-0 z-40 fixed flex flex-col bg-tangerine-50 border-tangerine-ink border-l-2 w-89 max-w-full h-screen font-mono text-tangerine-ink text-xs"
        >
            <div className="flex justify-between items-center gap-2 px-4 py-3 border-tangerine-ink border-b-2">
                <div className="min-w-0">
                    <div className="text-[10px] text-tangerine-500 tag-label">
                        PLATE {plate.indexLabel}
                    </div>
                    <h2 className="font-bold text-sm truncate" title={plate.name}>
                        {plate.name}
                    </h2>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    className="bg-tangerine-paper hover:bg-tangerine-500 shadow-[2px_2px_0px_#1C0D08] px-2.5 py-1 border-2 border-tangerine-ink font-bold text-[11px] hover:text-tangerine-paper uppercase shrink-0"
                >
                    Close
                </button>
            </div>

            <div className="flex flex-col flex-1 justify-between space-y-4 p-4 overflow-y-auto">
                <div className="bg-tangerine-100 border-2 border-tangerine-ink h-full">
                    <img
                        src={plate.src}
                        alt={altText || plate.name}
                        className="w-full max-h-64 object-contain"
                    />
                </div>

                <div className="space-y-4 overflow-y-auto shrink-0" >
                    <dl className="space-y-1.5 bg-tangerine-paper p-3 border-2 border-tangerine-ink text-[11px]">
                        <div className="flex justify-between gap-2">
                            <dt className="text-tangerine-ink/70 uppercase">Folder</dt>
                            <dd className="font-bold truncate">{plate.folder}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                            <dt className="text-tangerine-ink/70 uppercase">Format</dt>
                            <dd className="font-bold">{plate.ext}</dd>
                        </div>
                        <div className="pt-4">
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
    )

}

export default PlateInspector;
