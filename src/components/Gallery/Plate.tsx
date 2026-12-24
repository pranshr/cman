import { ViewMode, GalleryPlate } from "../../Pages/Gallery";

export type PlateProps = {
    viewMode: ViewMode,
    plate: GalleryPlate,
    index: number
}

const Plate = ({ viewMode, plate, index }: PlateProps) => {

    return viewMode === "list" ? (
        <div
            className={`flex items-center gap-4 px-3 py-2 
                ${index !== 0 ? "border-t-2 border-tangerine-ink" : ""
            }`}
        >
            <span>
                {plate.indexLabel}
            </span>
            <img
                src={plate.src}
                alt={plate.name}
                loading="lazy"
                decoding="async"
                className="bg-tangerine-200/60 border-2 border-tangerine-ink w-12 h-12 shrink-0"
            />
            <div className="flex-1 min-w-0">
                <div className="font-bold text-sm truncate">{plate.name}</div>
                <div className="font-mono text-tangerine-ink/75 text-xs truncate">
                    {plate.relativePath}
                </div>
            </div>
            <span className="bg-tangerine-paper px-2 py-0.5 border-2 border-tangerine-ink tag-label shrink-0">
                {plate.ext}
            </span>
        </div>

    ) : (

        <article
            className={`flex flex-col border-2 border-tangerine-ink bg-tangerine-50 transition-transform duration-100 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[4px_4px_0px_#1C0D08] 
                ${viewMode === "ratio" ? "mb-6 break-inside-avoid" : ""
            }`}
        >
            <div className="relative bg-tangerine-100">
                <span className="top-0 left-0 z-10 absolute bg-tangerine-500 px-3 py-1.5 border-tangerine-ink border-r-2 border-b-2 text-tangerine-paper tag-label">
                    {plate.indexLabel}
                </span>
                <img
                    src={plate.src}
                    alt={plate.name}
                    loading="lazy"
                    decoding="async"
                    className={
                        viewMode === "grid"
                            ? "aspect-square w-full object-cover"
                            : "h-auto w-full object-contain"
                    }
                />
            </div>
            <div className="flex justify-between items-center gap-2 bg-tangerine-50 px-3 py-2.5 border-tangerine-ink border-t-2">
                <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm truncate">{plate.name}</div>
                    <div className="font-mono text-tangerine-ink/75 text-xs truncate">
                        {plate.relativePath}
                    </div>
                </div>
                <span className="bg-tangerine-300 px-3.5 py-1.5 border-2 border-tangerine-ink tag-label shrink-0">
                    {plate.ext}
                </span>
            </div>
        </article>
    )

}

export default Plate;