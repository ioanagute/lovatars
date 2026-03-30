import { defaultWindowIcon } from '@tauri-apps/api/app'
import { isTauri } from '@tauri-apps/api/core'
import { Image } from '@tauri-apps/api/image'
import { Menu } from '@tauri-apps/api/menu'
import { TrayIcon, type TrayIconEvent } from '@tauri-apps/api/tray'
import {
  PhysicalPosition,
  currentMonitor,
  getCurrentWindow
} from '@tauri-apps/api/window'
import { LazyStore } from '@tauri-apps/plugin-store'
import type { ActivitySelectedEvent, WidgetDesktopAPI } from '../../../shared/desktop'
import {
  ACTIVITY_DEFINITIONS,
  CHARACTER_DEFINITIONS,
  DEFAULT_WIDGET_STATE,
  type ActivityId,
  type CharacterId,
  type WidgetState,
  type WindowPosition
} from '../../../shared/widget'

const STORE_PATH = 'widget-state.json'
const STORE_KEY = 'widget'
const WINDOW_SIZE = { width: 420, height: 300 }
const ENABLE_TAURI_TRAY = true
const stateStore = new LazyStore(STORE_PATH, {
  autoSave: false,
  defaults: {
    [STORE_KEY]: DEFAULT_WIDGET_STATE
  }
})
const activityListeners = new Set<(event: ActivitySelectedEvent) => void>()

let cachedState: WidgetState = DEFAULT_WIDGET_STATE
let setupPromise: Promise<void> | null = null
let trayPromise: Promise<void> | null = null
let allowClose = false

function normalizeState(state?: WidgetState): WidgetState {
  return {
    windowPosition: state?.windowPosition,
    activities: {
      ...DEFAULT_WIDGET_STATE.activities,
      ...state?.activities
    }
  }
}

function emitActivitySelected(event: ActivitySelectedEvent): void {
  for (const listener of activityListeners) {
    listener(event)
  }
}

function loadFallbackState(): WidgetState {
  const rawValue = window.localStorage.getItem(STORE_KEY)
  if (!rawValue) {
    return DEFAULT_WIDGET_STATE
  }

  try {
    return normalizeState(JSON.parse(rawValue) as WidgetState)
  } catch {
    return DEFAULT_WIDGET_STATE
  }
}

function saveFallbackState(state: WidgetState): void {
  window.localStorage.setItem(STORE_KEY, JSON.stringify(state))
}

async function loadState(): Promise<WidgetState> {
  if (!isTauri()) {
    cachedState = loadFallbackState()
    return cachedState
  }

  const persisted = await stateStore.get<WidgetState>(STORE_KEY)
  cachedState = normalizeState(persisted)
  return cachedState
}

async function saveState(state: WidgetState): Promise<void> {
  const normalized = normalizeState(state)
  cachedState = normalized

  if (!isTauri()) {
    saveFallbackState(normalized)
    return
  }

  await stateStore.set(STORE_KEY, normalized)
  await stateStore.save()
}

async function getDefaultWindowPosition(): Promise<WindowPosition | undefined> {
  const monitor = await currentMonitor()
  if (!monitor) {
    return undefined
  }

  return {
    x: Math.round(monitor.workArea.position.x + monitor.workArea.size.width - WINDOW_SIZE.width - 32),
    y: Math.round(monitor.workArea.position.y + monitor.workArea.size.height - WINDOW_SIZE.height - 48)
  }
}

async function applyInitialWindowState(): Promise<void> {
  if (!isTauri()) {
    return
  }

  const appWindow = getCurrentWindow()
  await appWindow.setAlwaysOnTop(true)
  await appWindow.setShadow(false).catch(() => undefined)

  const initialState = await loadState()
  const position = initialState.windowPosition ?? (await getDefaultWindowPosition())

  if (position) {
    await appWindow.setPosition(new PhysicalPosition(position.x, position.y))
    if (!initialState.windowPosition) {
      await saveState({
        ...initialState,
        windowPosition: position
      })
    }
  }

  await appWindow.onMoved(async ({ payload }) => {
    await saveState({
      ...cachedState,
      windowPosition: {
        x: payload.x,
        y: payload.y
      }
    })
  })
}

async function createTrayIconImage(): Promise<Image | null> {
  const existingIcon = await defaultWindowIcon()
  if (existingIcon) {
    return existingIcon
  }

  const size = 16
  const rgba = new Uint8Array(size * size * 4)

  const fillPixel = (x: number, y: number, r: number, g: number, b: number, a = 255) => {
    const offset = (y * size + x) * 4
    rgba[offset] = r
    rgba[offset + 1] = g
    rgba[offset + 2] = b
    rgba[offset + 3] = a
  }

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      fillPixel(x, y, 255, 251, 235)
    }
  }

  const heartPixels: Array<[number, number]> = [
    [4, 3], [5, 3], [9, 3], [10, 3],
    [3, 4], [4, 4], [5, 4], [6, 4], [8, 4], [9, 4], [10, 4], [11, 4],
    [3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [8, 5], [9, 5], [10, 5], [11, 5],
    [4, 6], [5, 6], [6, 6], [7, 6], [8, 6], [9, 6], [10, 6],
    [5, 7], [6, 7], [7, 7], [8, 7], [9, 7],
    [6, 8], [7, 8], [8, 8],
    [7, 9]
  ]

  for (const [x, y] of heartPixels) {
    fillPixel(x, y, 244, 114, 182)
  }

  return Image.new(rgba, size, size)
}

async function setupTray(): Promise<void> {
  if (!isTauri()) {
    return
  }

  if (!trayPromise) {
    trayPromise = (async () => {
      const appWindow = getCurrentWindow()
      const trayMenu = await Menu.new({
        items: [
          {
            id: 'show-widget',
            text: 'Show Widget',
            action: () => {
              void appWindow.show()
              void appWindow.setFocus()
            }
          },
          {
            id: 'quit-widget',
            text: 'Quit',
            action: () => {
              allowClose = true
              void appWindow.close()
            }
          }
        ]
      })

      await TrayIcon.new({
        id: 'lovatars-tray',
        icon: await createTrayIconImage(),
        tooltip: 'Couple Widget',
        menu: trayMenu,
        showMenuOnLeftClick: false,
        action: (event: TrayIconEvent) => {
          if (event.type === 'Click' && event.button === 'Left' && event.buttonState === 'Up') {
            void appWindow.show()
            void appWindow.setFocus()
          }
        }
      })
    })()
  }

  await trayPromise
}

async function updateActivity(characterId: CharacterId, activityId: ActivityId): Promise<void> {
  const nextState = normalizeState({
    ...cachedState,
    activities: {
      ...cachedState.activities,
      [characterId]: activityId
    }
  })

  await saveState(nextState)
  emitActivitySelected({ characterId, activityId })
}

async function openTauriCharacterMenu(characterId: CharacterId): Promise<void> {
  const menu = await Menu.new({
    items: CHARACTER_DEFINITIONS[characterId].availableActivities.map((activityId) => {
      const activity = ACTIVITY_DEFINITIONS[activityId]
      const activePrefix = cachedState.activities[characterId] === activityId ? '•' : ' '

      return {
        id: `${characterId}:${activityId}`,
        text: `${activePrefix} ${activity.emoji} ${activity.label}`,
        action: () => {
          void updateActivity(characterId, activityId)
        }
      }
    })
  })

  await menu.popup()
}

async function openFallbackCharacterMenu(characterId: CharacterId): Promise<void> {
  const choices = CHARACTER_DEFINITIONS[characterId].availableActivities
    .map((activityId) => `${activityId}: ${ACTIVITY_DEFINITIONS[activityId].label}`)
    .join('\n')
  const selection = window.prompt(`Choose ${characterId}'s activity:\n${choices}`, cachedState.activities[characterId])

  if (!selection) {
    return
  }

  const nextActivity = CHARACTER_DEFINITIONS[characterId].availableActivities.find((activityId) => activityId === selection)
  if (!nextActivity) {
    return
  }

  await updateActivity(characterId, nextActivity)
}

export const widgetDesktop: WidgetDesktopAPI = {
  setup: async () => {
    if (!setupPromise) {
      setupPromise = (async () => {
        await loadState()

        if (!isTauri()) {
          return
        }

        await applyInitialWindowState()
        if (ENABLE_TAURI_TRAY) {
          await setupTray()
        }
      })()
    }

    await setupPromise
  },
  getInitialState: async () => {
    await widgetDesktop.setup()
    return cachedState
  },
  startWindowDrag: async () => {
    if (!isTauri()) {
      return
    }

    await getCurrentWindow().startDragging()
  },
  minimizeWindow: async () => {
    if (!isTauri()) {
      return
    }

    await getCurrentWindow().minimize()
  },
  quitApp: async () => {
    if (!isTauri()) {
      window.close()
      return
    }

    allowClose = true
    await getCurrentWindow().close()
  },
  openCharacterMenu: async (characterId) => {
    if (isTauri()) {
      await openTauriCharacterMenu(characterId)
      return
    }

    await openFallbackCharacterMenu(characterId)
  },
  onActivitySelected: (listener) => {
    activityListeners.add(listener)

    return () => {
      activityListeners.delete(listener)
    }
  }
}
