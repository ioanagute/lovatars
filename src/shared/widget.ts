export const CHARACTER_IDS = ['you', 'boyfriend'] as const
export const ACTIVITY_IDS = ['idle', 'gaming', 'vibecoding', 'crafting', 'reading'] as const

export type CharacterId = (typeof CHARACTER_IDS)[number]
export type ActivityId = (typeof ACTIVITY_IDS)[number]

export type ActivityDefinition = {
  id: ActivityId
  label: string
  emoji: string
  props: string[]
  accent: string
}

export type CharacterDefinition = {
  id: CharacterId
  name: string
  palette: string
  bodyColor: string
  hairColor: string
  availableActivities: ActivityId[]
  defaultActivity: ActivityId
}

export type WindowPosition = {
  x: number
  y: number
}

export type WidgetState = {
  windowPosition?: WindowPosition
  activities: Record<CharacterId, ActivityId>
}

export const ACTIVITY_DEFINITIONS: Record<ActivityId, ActivityDefinition> = {
  idle: {
    id: 'idle',
    label: 'Chilling in our corner',
    emoji: '💤',
    props: ['tea', 'blanket'],
    accent: '#c084fc'
  },
  gaming: {
    id: 'gaming',
    label: 'Button-mashing together',
    emoji: '🎮',
    props: ['controller', 'spark'],
    accent: '#fb923c'
  },
  vibecoding: {
    id: 'vibecoding',
    label: 'Vibecoding side quest',
    emoji: '💻',
    props: ['laptop', 'notes'],
    accent: '#60a5fa'
  },
  crafting: {
    id: 'crafting',
    label: 'Making tiny treasures',
    emoji: '🧶',
    props: ['yarn', 'heart'],
    accent: '#34d399'
  },
  reading: {
    id: 'reading',
    label: 'Quiet reading hour',
    emoji: '📚',
    props: ['book', 'lamp'],
    accent: '#f472b6'
  }
}

export const CHARACTER_DEFINITIONS: Record<CharacterId, CharacterDefinition> = {
  you: {
    id: 'you',
    name: 'You',
    palette: '#f9a8d4',
    bodyColor: '#fbcfe8',
    hairColor: '#9d174d',
    availableActivities: ['idle', 'gaming', 'crafting', 'reading'],
    defaultActivity: 'idle'
  },
  boyfriend: {
    id: 'boyfriend',
    name: 'Him',
    palette: '#93c5fd',
    bodyColor: '#bfdbfe',
    hairColor: '#1e3a8a',
    availableActivities: ['idle', 'gaming', 'vibecoding'],
    defaultActivity: 'idle'
  }
}

export const DEFAULT_ACTIVITIES: Record<CharacterId, ActivityId> = {
  you: CHARACTER_DEFINITIONS.you.defaultActivity,
  boyfriend: CHARACTER_DEFINITIONS.boyfriend.defaultActivity
}

export const DEFAULT_WIDGET_STATE: WidgetState = {
  activities: DEFAULT_ACTIVITIES
}

export const ACTIVITY_PROP_EMOJIS: Record<string, string> = {
  tea: '☕',
  blanket: '🧸',
  controller: '🎮',
  spark: '✨',
  laptop: '💻',
  notes: '📝',
  yarn: '🧶',
  heart: '💖',
  book: '📖',
  lamp: '🛋️'
}

export function isCharacterId(value: string): value is CharacterId {
  return (CHARACTER_IDS as readonly string[]).includes(value)
}
