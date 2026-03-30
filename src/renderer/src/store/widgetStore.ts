import { create } from 'zustand'
import { DEFAULT_WIDGET_STATE, type ActivityId, type CharacterId, type WidgetState } from '../../../shared/widget'

type WidgetStore = WidgetState & {
  hydrated: boolean
  hydrate: (state: WidgetState) => void
  setActivity: (characterId: CharacterId, activityId: ActivityId) => void
}

export const useWidgetStore = create<WidgetStore>((set) => ({
  ...DEFAULT_WIDGET_STATE,
  hydrated: false,
  hydrate: (state) =>
    set(() => ({
      ...DEFAULT_WIDGET_STATE,
      ...state,
      activities: {
        ...DEFAULT_WIDGET_STATE.activities,
        ...state.activities
      },
      hydrated: true
    })),
  setActivity: (characterId, activityId) =>
    set((state) => ({
      ...state,
      activities: {
        ...state.activities,
        [characterId]: activityId
      }
    }))
}))
