use serde::Serialize;
use std::{format, fs};
use std::path::{PathBuf, Path};


#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct PublicImage {
    name: String,
    relative_path: String,
    absolute_path: String,
}


const PUBLIC_DIR: &str = r"/mnt/D/WebProj/Dad's Work/ywca-new-ex/public/images";
const IMAGE_EXTS: [&str; 6] = ["png", "jpg", "jpeg", "webp", "gif", "svg"];

fn collect_images(root: &Path, curr: &Path, out: &mut Vec<PublicImage>) -> Result<(), String> {
    let entries = fs::read_dir(curr)
        .map_err(|e| format!("Failed to read \"{}\"! {e}", curr.display()))?
    ;

    for entry in entries.flatten() {
        let file_type = match entry.file_type() {
            Ok(ft) => ft,
            Err(_) => continue,
        };

        if file_type.is_symlink() {
            continue;
        }

        let path = entry.path();
        if file_type.is_dir() {
            collect_images(root, &path, out)?;
            continue;
        }
        if file_type.is_file() {
                let is_img = path
                .extension()
                .and_then(|s| s.to_str())
                .is_some_and(|s| IMAGE_EXTS.contains(&s.to_lowercase().as_str()))
            ;

            if is_img {
                let name = path
                    .file_name()
                    .map(|n| n.to_string_lossy().into_owned())
                    .unwrap_or_default();

                let rel = path.strip_prefix(root).unwrap_or(&path);
                let relative_path = rel.to_string_lossy().replace('\\', "/");
                let absolute_path = path.to_string_lossy().replace("\\", "/");
                
                out.push(PublicImage { name, relative_path, absolute_path});
            }
        }
    }

    Ok(())
}

#[tauri::command]
fn list_public_images() -> Result<Vec<PublicImage>, String> {
    let root = PathBuf::from(PUBLIC_DIR);
    let mut files = Vec::new();

    collect_images(&root, &root, &mut files)?;
    files.sort_by(|a, b| a.relative_path.cmp(&b.relative_path));
    Ok(files)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![list_public_images])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

// fn list_public_images() -> Result<Vec<String>, String> {
//     let dir: PathBuf = PathBuf::from(PUBLIC_DIR);
//     let entries = fs::read_dir(&dir)
//         .map_err(|e| format!("Failed to read \"{}\"! {e}", dir.display()))?
//     ;
//     let mut files: Vec<String> = Vec::new();

//     for entry in entries.flatten() {
//         let path = entry.path();
//         if path.is_file() {
//             let is_path = path
//                 .extension()
//                 .and_then(|s| s.to_str())
//                 .is_some_and(|s| IMAGE_EXTS.contains(&s.to_lowercase().as_str()))
//             ;
            
//             if is_path {
//                 files.push(path.to_string_lossy().into_owned());
//             }
//         }
//     }

//     files.sort();
//     Ok(files)
// }


