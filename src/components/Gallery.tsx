import { useEffect, useState } from "react";
import { convertFileSrc, invoke } from "@tauri-apps/api/core";


type PublicImage = {
    name: string;
    relativePath: string;
    absolutePath: string;
};


const Gallery = () => {

    const [images, setImages] = useState<PublicImage[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        invoke<PublicImage[]>("list_public_images")
            .then(setImages)
            .catch(err => setError(String(err)));
    }, []);

    return (
        <section className="bg-[radial-gradient(#1C0D081F_1px,transparent_1px)] bg-tangerine-paper p-6 min-h-screen bg-size-[20px_20px] text-tangerine-ink">
            {/* Swiss header with hard rule and count pill */}
            <header className="flex justify-between items-end mx-auto mb-8 pb-4 border-tangerine-ink border-b-2 max-w-6xl">
                <div>
                    <p className="font-mono font-bold text-tangerine-500 text-xs uppercase tracking-widest">
                        [DIR] public/images
                    </p>
                    <h1 className="font-bold text-4xl tracking-tight">
                        Public Folder Gallery
                    </h1>
                </div>
                <span className="bg-tangerine-100 px-3 py-1 border-2 border-tangerine-ink font-mono font-bold text-xs uppercase">
                    {images.length} Files
                </span>
            </header>

            {error && (
                <p className="bg-tangerine-500 shadow-[4px_4px_0px_#1C0D08] mx-auto mb-6 px-4 py-2 border-2 border-tangerine-ink max-w-6xl font-mono font-bold text-tangerine-paper text-sm">
                    ERR: {error}
                </p>
            )}

            <div className="gap-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mx-auto max-w-6xl">
                {images.map((img, index) => {
                    const src = convertFileSrc(img.absolutePath);
                    const badgeNumber = String(index + 1).padStart(2, "0");

                    return (
                        <article
                            key={img.relativePath}
                            className="group flex flex-col bg-tangerine-50 hover:shadow-[4px_4px_0px_#1C0D08] border-2 border-tangerine-ink transition-transform hover:-translate-x-1 hover:-translate-y-1 duration-100"
                        >
                            {/* Image frame with index badge */}
                            <div className="relative bg-tangerine-100 overflow-hidden">
                                <span className="top-0 left-0 z-10 absolute bg-tangerine-500 px-2 py-0.5 border-tangerine-ink border-r-2 border-b-2 font-mono font-bold text-tangerine-paper text-xs">
                                    {badgeNumber}
                                </span>
                                <img
                                    src={src}
                                    alt={img.name}
                                    className="w-full object-cover aspect-square"
                                    loading="lazy"
                                    decoding="async"
                                />
                            </div>

                            {/* Metadata footer separated by a hard rule */}
                            <div className="bg-tangerine-50 px-3 py-2.5 border-tangerine-ink border-t-2">
                                <div
                                    className="font-bold text-tangerine-ink text-sm truncate"
                                    title={img.name}
                                >
                                    {img.name}
                                </div>
                                <div
                                    className="font-mono text-tangerine-ink/75 text-xs truncate"
                                    title={img.relativePath}
                                >
                                    {img.relativePath}
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    )
}

export default Gallery;