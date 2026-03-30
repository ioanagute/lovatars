# Lovatars Couple Widget

A cozy desktop widget for Windows built with Tauri, React, Vite, and Zustand.

The app renders a small always-on-top couple scene with two characters, activity switching, saved window position, and lightweight desktop controls.

## What It Does

- Shows two characters: `You` and `Him`
- Supports activity switching with native context menus
- Persists character activities between launches
- Persists widget position between launches
- Uses a frameless transparent desktop window
- Stays always on top
- Includes visible window controls:
  - `_` minimizes the widget
  - `X` closes the app
- Includes a tray menu with `Show Widget` and `Quit`

## Tech Stack

- Tauri 2
- React 19
- Vite
- TypeScript
- Zustand
- `@tauri-apps/plugin-store`

## Current Activities

- `idle`
- `gaming`
- `vibecoding`
- `crafting`
- `reading`

Character availability is defined in [src/shared/widget.ts](/c:/Users/Inna/lovatars/src/shared/widget.ts).

## Project Structure

- [src/renderer/src](/c:/Users/Inna/lovatars/src/renderer/src): React UI
- [src/renderer/src/components](/c:/Users/Inna/lovatars/src/renderer/src/components): widget scene and character components
- [src/renderer/src/lib/widgetDesktop.ts](/c:/Users/Inna/lovatars/src/renderer/src/lib/widgetDesktop.ts): desktop integration for Tauri and browser fallback
- [src/shared/widget.ts](/c:/Users/Inna/lovatars/src/shared/widget.ts): shared widget data model and activity definitions
- [src/shared/desktop.ts](/c:/Users/Inna/lovatars/src/shared/desktop.ts): shared desktop API types
- [src-tauri](/c:/Users/Inna/lovatars/src-tauri): native Tauri app, permissions, config, and bundling

## Getting Started

### Prerequisites

- Node.js
- npm
- Rust toolchain
- Windows build tools for Tauri desktop builds

### Install Dependencies

```powershell
npm install
```

### Run in Development

```powershell
npm run tauri:dev
```

This starts the Vite frontend and launches the Tauri desktop app.

## Available Scripts

```powershell
npm run dev
npm run build
npm run preview
npm run tauri:dev
npm run tauri:build
```

## Build for Distribution

```powershell
npm run tauri:build
```

Build artifacts are generated under:

- [src-tauri/target/release/bundle/msi](/c:/Users/Inna/lovatars/src-tauri/target/release/bundle/msi)
- [src-tauri/target/release/bundle/nsis](/c:/Users/Inna/lovatars/src-tauri/target/release/bundle/nsis)

## Window Behavior

- Frameless transparent widget window
- Fixed widget size: `420 x 300`
- Always on top
- Minimizable
- Not resizable
- Kept on the taskbar when minimized

The native window configuration lives in [src-tauri/tauri.conf.json](/c:/Users/Inna/lovatars/src-tauri/tauri.conf.json).

## State Persistence

Widget state is saved with Tauri Store and includes:

- window position
- current activity for each character

On Windows, the saved state is stored in the app data directory, typically:

```text
C:\Users\<your-user>\AppData\Roaming\com.lovatars.couplewidget\widget-state.json
```

## Notes

- The project originally started from an Electron-oriented plan, but the current implementation is Tauri-based.
- The visual layer currently uses placeholder pixel-style art and simple CSS/SVG scene elements.
- The app is currently optimized for Windows first.

