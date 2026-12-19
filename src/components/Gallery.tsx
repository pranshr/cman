import { useEffect, useState } from "react";
import { convertFileSrc, invoke } from "@tauri-apps/api/core";


const Gallery = () => {

    const [images, setImages] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);
    const PUBLIC_IMAGES_DIR = "/mnt/D/WebProj/Dad's Work/ywca-new-ex/public/images/";

    useEffect(() => {
        invoke<string[]>("list_public_images")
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
                {images.map((filePath) => {
                    const src = convertFileSrc(`${PUBLIC_IMAGES_DIR}/${filePath}`);
                    const fileName = filePath.split(/[/\\]/).pop() ?? "image";

                    return (
                        <div
                            key={filePath}
                            className="flex flex-col bg-white/15 shadow-md p-2 rounded-lg transition-all hover:-translate-y-2 duration-50 ease-in-out"
                        >
                            <img
                                src={src}
                                alt={fileName}
                                className="shadow-xl mb-2 rounded-md w-full object-cover aspect-square"
                            />
                            <div
                                className="font-medium text-white truncate"
                                title={fileName}
                            >
                                Name
                            </div>
                            <div
                                className="text-white/75 text-xs truncate"
                                title={fileName}
                            >
                                {fileName}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    )
}

export default Gallery;