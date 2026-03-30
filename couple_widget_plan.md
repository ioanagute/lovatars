# 💕 Couple Desktop Widget — AI Agent Implementation Plan

> A pixel-art Windows desktop widget where two virtual characters (you and your boyfriend) live on your screen and animate through daily activities like vibecoding, gaming, crafting, and reading.

---

## 🧰 Tech Stack

| Layer | Tool | Why |
|---|---|---|
| Desktop shell | **Electron** | Transparent, always-on-top window; native Windows integration |
| UI framework | **React 18 + TypeScript** | Component-based; easy character/state management |
| Build tool | **Vite + electron-vite** | Fast HMR in development |
| Animation | **Framer Motion** | Smooth sprite-like CSS animations |
| Styling | **CSS Modules** | Scoped styles per character/scene |
| Packaging | **electron-builder** | Produces a `.exe` installer for Windows |
| Persistence | **electron-store** | Saves widget position, active activities |

---

## 📁 Project Structure

```
couple-widget/
├── electron/
│   ├── main.ts              # Electron main process
│   └── preload.ts           # Context bridge (IPC)
├── src/
│   ├── components/
│   │   ├── Widget.tsx        # Root widget wrapper
│   │   ├── Character.tsx     # Reusable character renderer
│   │   ├── Scene.tsx         # Background + props layer
│   │   ├── ActivityBubble.tsx # Speech/action bubble
│   │   └── TrayMenu.tsx      # System tray options UI
│   ├── characters/
│   │   ├── you.ts            # Your character definition
│   │   └── boyfriend.ts      # Boyfriend character definition
│   ├── activities/
│   │   ├── index.ts          # Activity registry
│   │   ├── gaming.ts
│   │   ├── vibecoding.ts
│   │   ├── crafting.ts
│   │   └── reading.ts
│   ├── sprites/              # PNG sprite sheets or SVG frames
│   │   ├── you/
│   │   └── boyfriend/
│   ├── hooks/
│   │   ├── useActivityCycle.ts
│   │   └── useDrag.ts
│   ├── store/
│   │   └── widgetStore.ts    # Zustand state store
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── electron-builder.config.js
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## 🚀 Phase 1 — Project Scaffolding

### Step 1.1 — Initialize the project

```bash
npm create electron-vite@latest couple-widget -- --template react-ts
cd couple-widget
npm install
```

### Step 1.2 — Install dependencies

```bash
npm install framer-motion zustand electron-store
npm install -D electron-builder @types/node
```

### Step 1.3 — Configure `vite.config.ts`

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') }
  }
})
```

---

## 🪟 Phase 2 — Electron Window Setup

### Step 2.1 — `electron/main.ts`

Create a **transparent, frameless, always-on-top** window:

```ts
import { app, BrowserWindow, Tray, Menu, nativeImage } from 'electron'
import path from 'path'

let win: BrowserWindow | null
let tray: Tray | null

app.whenReady().then(() => {
  win = new BrowserWindow({
    width: 320,
    height: 220,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
    },
  })

  // Remove from Alt+Tab and taskbar
  win.setAlwaysOnTop(true, 'screen-saver')

  // Load the React app
  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  setupTray()
})

function setupTray() {
  // Use a small icon image for the system tray
  const icon = nativeImage.createFromPath(path.join(__dirname, '../src/sprites/tray-icon.png'))
  tray = new Tray(icon)
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show Widget', click: () => win?.show() },
    { label: 'Quit', click: () => app.quit() },
  ])
  tray.setToolTip('Couple Widget 💕')
  tray.setContextMenu(contextMenu)
}

app.on('window-all-closed', (e: Event) => e.preventDefault())
```

### Step 2.2 — `electron/preload.ts`

```ts
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  moveWindow: (x: number, y: number) => ipcRenderer.send('move-window', x, y),
  getWindowPos: () => ipcRenderer.invoke('get-window-pos'),
})
```

---

## 🎨 Phase 3 — Character & Activity System

### Step 3.1 — Activity definitions (`src/activities/index.ts`)

Each activity has an ID, display label, sprite frames, and props to show:

```ts
export type Activity = {
  id: string
  label: string          // shown in speech bubble
  emoji: string          // displayed above character
  spriteSet: string      // folder name under /sprites
  idleFrames: number     // how many sprite frames exist
  props?: string[]       // decorative props to show (e.g. 'laptop', 'book')
  loop: boolean
}

export const ACTIVITIES: Record<string, Activity> = {
  gaming: {
    id: 'gaming',
    label: 'gaming 🎮',
    emoji: '🎮',
    spriteSet: 'gaming',
    idleFrames: 4,
    props: ['controller'],
    loop: true,
  },
  vibecoding: {
    id: 'vibecoding',
    label: 'vibing & coding ✨',
    emoji: '💻',
    spriteSet: 'coding',
    idleFrames: 4,
    props: ['laptop'],
    loop: true,
  },
  crafting: {
    id: 'crafting',
    label: 'crafting 🧶',
    emoji: '🧶',
    spriteSet: 'crafting',
    idleFrames: 3,
    props: ['yarn'],
    loop: true,
  },
  reading: {
    id: 'reading',
    label: 'reading 📖',
    emoji: '📖',
    spriteSet: 'reading',
    idleFrames: 3,
    props: ['book'],
    loop: true,
  },
  idle: {
    id: 'idle',
    label: 'chilling~',
    emoji: '💤',
    spriteSet: 'idle',
    idleFrames: 2,
    loop: true,
  },
}
```

### Step 3.2 — Character definitions

**`src/characters/you.ts`**
```ts
import { ACTIVITIES } from '../activities'

export const YOU = {
  id: 'you',
  name: 'You',
  spriteBase: '/sprites/you',
  availableActivities: ['gaming', 'crafting', 'reading', 'idle'],
  defaultActivity: 'idle',
  palette: '#f9a8d4',   // pink tint for your character bubble
}
```

**`src/characters/boyfriend.ts`**
```ts
export const BOYFRIEND = {
  id: 'boyfriend',
  name: 'Him',
  spriteBase: '/sprites/boyfriend',
  availableActivities: ['gaming', 'vibecoding', 'idle'],
  defaultActivity: 'idle',
  palette: '#93c5fd',   // blue tint for his bubble
}
```

---

## 🏗️ Phase 4 — React Components

### Step 4.1 — Global state (`src/store/widgetStore.ts`)

```ts
import { create } from 'zustand'

type CharacterState = {
  activity: string
  setActivity: (id: string, activity: string) => void
}

type WidgetStore = {
  you: { activity: string }
  boyfriend: { activity: string }
  setActivity: (who: 'you' | 'boyfriend', activity: string) => void
}

export const useWidgetStore = create<WidgetStore>((set) => ({
  you: { activity: 'idle' },
  boyfriend: { activity: 'idle' },
  setActivity: (who, activity) =>
    set((state) => ({ [who]: { ...state[who], activity } })),
}))
```

### Step 4.2 — `Character.tsx`

Renders an animated pixel-art sprite + emoji + speech bubble:

```tsx
import { motion, AnimatePresence } from 'framer-motion'
import { ACTIVITIES } from '../activities'
import styles from './Character.module.css'

type Props = {
  spriteBase: string
  activity: string
  name: string
  palette: string
  flip?: boolean   // mirror sprite for right-side character
}

export function Character({ spriteBase, activity, name, palette, flip }: Props) {
  const act = ACTIVITIES[activity] || ACTIVITIES.idle

  return (
    <div className={styles.wrapper} style={{ transform: flip ? 'scaleX(-1)' : 'none' }}>
      {/* Sprite animation */}
      <motion.div
        key={activity}
        className={styles.sprite}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Swap between sprite frames using CSS animation */}
        <div
          className={styles.spriteSheet}
          style={{
            backgroundImage: `url('${spriteBase}/${act.spriteSet}.png')`,
            animationDuration: `${act.idleFrames * 0.25}s`,
          }}
        />
      </motion.div>

      {/* Emoji bubble */}
      <AnimatePresence mode="wait">
        <motion.div
          key={act.emoji}
          className={styles.emoji}
          initial={{ scale: 0, y: -4 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0 }}
        >
          {act.emoji}
        </motion.div>
      </AnimatePresence>

      {/* Activity label */}
      <motion.div
        className={styles.label}
        style={{ background: palette }}
        layout
      >
        {act.label}
      </motion.div>
    </div>
  )
}
```

### Step 4.3 — `Widget.tsx` (root component)

```tsx
import { Character } from './Character'
import { Scene } from './Scene'
import { useWidgetStore } from '../store/widgetStore'
import { YOU } from '../characters/you'
import { BOYFRIEND } from '../characters/boyfriend'
import { useDrag } from '../hooks/useDrag'
import styles from './Widget.module.css'

export function Widget() {
  const { you, boyfriend } = useWidgetStore()
  const { dragRef, handleMouseDown } = useDrag()

  return (
    <div ref={dragRef} className={styles.container} onMouseDown={handleMouseDown}>
      <Scene />
      <div className={styles.characters}>
        <Character
          spriteBase={YOU.spriteBase}
          activity={you.activity}
          name={YOU.name}
          palette={YOU.palette}
        />
        <Character
          spriteBase={BOYFRIEND.spriteBase}
          activity={boyfriend.activity}
          name={BOYFRIEND.name}
          palette={BOYFRIEND.palette}
          flip
        />
      </div>
    </div>
  )
}
```

### Step 4.4 — `Scene.tsx`

Renders the background (a cozy room) and any shared props:

```tsx
import styles from './Scene.module.css'

export function Scene() {
  return (
    <div className={styles.scene}>
      {/* Pixel art room background */}
      <div className={styles.floor} />
      <div className={styles.window} />
      {/* Add decorative items: plant, rug, cat, etc. */}
    </div>
  )
}
```

### Step 4.5 — Context Menu / Right-click to change activity

Add a right-click context menu per character to switch their activity:

```tsx
// In Widget.tsx — listen for right-click on each character
// Show a small floating menu with activity options
// Call useWidgetStore().setActivity('you', 'gaming') on selection
```

---

## 🎞️ Phase 5 — Sprites

### Option A — Pixel Art (recommended, most charming)

- Use **Aseprite** or **Pixelorama** (free) to draw 32×32 or 48×48 sprites
- Export as a horizontal sprite sheet: `idle.png`, `gaming.png`, `coding.png`, etc.
- Animate via CSS `steps()` on `background-position`:

```css
.spriteSheet {
  width: 48px;
  height: 48px;
  background-repeat: no-repeat;
  animation: walk steps(4) infinite;
}

@keyframes walk {
  from { background-position: 0px; }
  to   { background-position: -192px; } /* 4 frames × 48px */
}
```

### Option B — SVG Characters (easier to start)

- Draw simple blob/chibi characters as SVGs in Figma or Inkscape
- Animate body parts (arms, eyes) with Framer Motion `animate` props
- No sprite sheet needed — just CSS keyframes on SVG paths

> **Recommendation**: Start with Option B SVGs to get the app working, then upgrade to pixel sprites later.

---

## 🖱️ Phase 6 — Draggable Widget

### `src/hooks/useDrag.ts`

```ts
import { useRef } from 'react'

export function useDrag() {
  const dragRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)
  const origin = useRef({ x: 0, y: 0 })

  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true
    origin.current = { x: e.screenX, y: e.screenY }

    const onMove = (ev: MouseEvent) => {
      if (!isDragging.current) return
      const dx = ev.screenX - origin.current.x
      const dy = ev.screenY - origin.current.y
      origin.current = { x: ev.screenX, y: ev.screenY }
      ;(window as any).electronAPI?.moveWindow(dx, dy)
    }

    const onUp = () => {
      isDragging.current = false
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  return { dragRef, handleMouseDown }
}
```

In `main.ts`, handle the IPC move event:

```ts
ipcMain.on('move-window', (_, dx: number, dy: number) => {
  if (!win) return
  const [x, y] = win.getPosition()
  win.setPosition(x + dx, y + dy)
})
```

---

## 📦 Phase 7 — Build & Package

### Step 7.1 — `electron-builder.config.js`

```js
module.exports = {
  appId: 'com.yourname.couplewidget',
  productName: 'Couple Widget',
  directories: { output: 'release' },
  files: ['dist/**/*', 'electron/**/*'],
  win: {
    target: 'nsis',           // produces a .exe installer
    icon: 'src/sprites/app-icon.ico',
  },
  nsis: {
    oneClick: true,
    perMachine: false,
  },
}
```

### Step 7.2 — `package.json` scripts

```json
"scripts": {
  "dev": "electron-vite dev",
  "build": "electron-vite build",
  "package": "npm run build && electron-builder"
}
```

### Step 7.3 — Build the installer

```bash
npm run package
# Output: release/Couple Widget Setup.exe
```

---

## ✨ Phase 8 — Nice-to-Have Features (add after MVP)

| Feature | How |
|---|---|
| **Auto activity based on time** | Morning = coffee idle, night = gaming/reading |
| **Heart particles when hovering** | Framer Motion `AnimatePresence` with random hearts |
| **Characters interact** | They turn to face each other when both idle |
| **Tray quick-switch** | Right-click tray icon → set activity without opening UI |
| **Custom names** | Settings screen via `electron-store` persistence |
| **Seasonal themes** | Swap room background based on system date |
| **Cat companion** | Third character that wanders between them |

---

## 🗂️ Implementation Order for AI Agent

Follow these phases **in order**. Complete and test each before moving on.

```
[x] Phase 1 — Scaffold project with electron-vite
[x] Phase 2 — Electron window (transparent, frameless, always-on-top)
[x] Phase 3 — Activity + character data definitions
[x] Phase 4 — React components (Widget → Character → Scene)
[x] Phase 5 — Add placeholder sprites (colored SVG rectangles first)
[x] Phase 6 — Drag to move widget
[ ] Phase 7 — Right-click context menu to change activities
[ ] Phase 8 — Replace placeholder sprites with real pixel art
[ ] Phase 9 — Package as .exe with electron-builder
[ ] Phase 10 — Optional: nice-to-have features
```

---

## 💡 Tips for the AI Agent

- Always run `npm run dev` to test in development before packaging
- The Electron window must have `transparent: true` AND `frame: false` for the floating effect
- Use `win.setIgnoreMouseEvents(false)` — don't ignore events or you can't click the widget
- CSS `pointer-events: none` on the transparent outer layer avoids accidental click blocking
- Sprite sheets should be **exact multiples** of your sprite size (e.g. 4 frames × 48px = 192px wide)
- Test drag behavior by logging `win.getPosition()` in the main process

---

*Built with love 💕 — a little world just for the two of you*
