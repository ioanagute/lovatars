import type { ActivityId, CharacterId, WidgetState } from './widget'

export type ActivitySelectedEvent = {
  characterId: CharacterId
  activityId: ActivityId
}

export type WidgetDesktopAPI = {
  setup: () => Promise<void>
  getInitialState: () => Promise<WidgetState>
  startWindowDrag: () => Promise<void>
  minimizeWindow: () => Promise<void>
  quitApp: () => Promise<void>
  openCharacterMenu: (characterId: CharacterId) => Promise<void>
  onActivitySelected: (listener: (event: ActivitySelectedEvent) => void) => () => void
}
