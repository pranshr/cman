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
    // const PUBLIC_IMAGES_DIR = "/mnt/D/WebProj/Dad's Work/ywca-new-ex/public/images/";

    useEffect(() => {
        invoke<PublicImage[]>("list_public_images")
            .then(setImages)
            .catch(err => setError(String(err)));
    }, []);

    return (
        <section className="p-4" >
            <h1 className="py-5 font-medium text-white text-4xl text-center" >
                Public Folder Gallery
            </h1>
            {error && <p>{error}</p>}

            <div className="gap-6 grid grid-cols-3 m-8">
                {images.map((img) => {
                    const src = convertFileSrc(img.absolutePath);

                    return (
                        <div
                            key={img.relativePath}
                            className="flex flex-col bg-white/15 shadow-md rounded-lg transition-all hover:-translate-y-2 duration-50 ease-in-out"
                        >
                            <img
                                src={src}
                                alt={img.name}
                                className="shadow-xl rounded-t-lg w-full object-cover aspect-square"
                                loading="lazy"
                                decoding="async"
                            />
                            <div className="p-2" >
                                <div
                                    className="font-medium text-white truncate"
                                    title={img.name}
                                >
                                    {img.name}
                                </div>
                                <div
                                    className="text-white/75 text-xs truncate"
                                    title={img.relativePath}
                                >
                                    {img.relativePath}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    )
}

export default Gallery;