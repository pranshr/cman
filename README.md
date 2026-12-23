# CMan

A tauri based local CMS like app that manages posts, images, and other external web media. Built for simple, easy management of content for developers and non-developers.
## Tech Stack

**Framework:** Tauri V2

**Frontend:** React + TypeScript

**Backend & IPC:** Rust 



## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)



## Develop Locally

Clone the project

```bash
  git clone https://github.com/pranshr/tauri-local-cms-like.git
```

Go to the project directory

```bash
  cd tauri-local-cms-like.git
```

Install dependencies

```bash
  npm install
```

Start the app

```bash
  npm run tauri dev
```


## Roadmap

- [ ] **Manage JSON files with posts**
  - Read, create, edit, and save posts stored in local JSON files (`posts.json`).
  - Block-based editor with preset blocks (Heading, Paragraph, Image, Gallery, Quote) and clear drag/reorder gutters.
  - One-click attachment of image `relativePath` values from the gallery into post blocks.
- [ ] **Comprehensive gallery viewer**
  - Subfolder grouping based on `relativePath`.
  - View toggle between uniform "Contact Sheet" squares and "Original Ratio" layout.
  - Index-numbered cards with monospace metadata (`name` + `relativePath`).
  - Lazy-loaded image previews (`loading="lazy"`, `decoding="async"`) for large, nested folders.
  - Optional scan caching in Rust state with a manual Rescan button.
  - Optional safe symlink support using `fs::canonicalize` with cycle protection and depth limits.
  - Swiss neo-brutalist UI with dot-grid canvas, hatched empty drop zones, hard `#1C0D08` borders/offset shadows, and the Tangerine Dreams color palette (`#EC3F00`–`#FFE6C8`).
## Color Reference

| Color           | Hex                                                                | Usage / Role                                                                 |
| --------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| Tangerine 50    | ![#FFE6C8](https://dummyimage.com/10/FFE6C8/white?text=+) #FFE6C8 | Main light surface / gallery card footer background                          |
| Tangerine 100   | ![#FFD29D](https://dummyimage.com/10/FFD29D/white?text=+) #FFD29D | Soft hover background / hatched empty drop-zone tint                         |
| Tangerine 200   | ![#FCB780](https://dummyimage.com/10/FCB780/white?text=+) #FCB780 | Selected card backdrop / subtle pattern stripes                              |
| Tangerine 300   | ![#F78E54](https://dummyimage.com/10/F78E54/white?text=+) #F78E54 | Secondary badges, category pills, active block gutter                        |
| Tangerine 400   | ![#F16428](https://dummyimage.com/10/F16428/white?text=+) #F16428 | Hover CTA state / secondary highlight                                        |
| Tangerine 500   | ![#EC3F00](https://dummyimage.com/10/EC3F00/white?text=+) #EC3F00 | Primary signal (Publish/Save buttons, active tabs, selected image border)    |
| Tangerine Paper | ![#FAF6F1](https://dummyimage.com/10/FAF6F1/white?text=+) #FAF6F1 | Quiet warm off-white canvas behind the photo gallery                         |
| Tangerine Ink   | ![#1C0D08](https://dummyimage.com/10/1C0D08/white?text=+) #1C0D08 | Body text, monospace paths, `2px` hard brutalist borders, and offset shadows |
