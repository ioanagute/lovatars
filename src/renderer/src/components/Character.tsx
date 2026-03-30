import type { CSSProperties, MouseEvent } from 'react'
import {
  ACTIVITY_DEFINITIONS,
  ACTIVITY_PROP_EMOJIS,
  CHARACTER_DEFINITIONS,
  type ActivityId,
  type CharacterId
} from '../../../shared/widget'
import { widgetDesktop } from '../lib/widgetDesktop'

type CharacterProps = {
  characterId: CharacterId
  activityId: ActivityId
  align: 'left' | 'right'
}

export default function Character({ characterId, activityId, align }: CharacterProps) {
  const character = CHARACTER_DEFINITIONS[characterId]
  const activity = ACTIVITY_DEFINITIONS[activityId]

  const handleContextMenu = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    await widgetDesktop.openCharacterMenu(characterId)
  }

  return (
    <button
      type="button"
      className={`character character--${align} character--${activityId}`}
      onContextMenu={handleContextMenu}
      title={`Right-click to change ${character.name}'s activity`}
      aria-label={`${character.name} is ${activity.label}. Right-click to change activity.`}
    >
      <div className="character__bubble" style={{ '--bubble': character.palette } as CSSProperties}>
        <span className="character__name">{character.name}</span>
        <span className="character__status">{activity.label}</span>
      </div>

      <div className="character__sprite-wrap">
        <span className="character__emoji">{activity.emoji}</span>
        <div
          className="character__sprite"
          style={
            {
              '--body': character.bodyColor,
              '--hair': character.hairColor,
              '--accent': activity.accent
            } as CSSProperties
          }
        >
          <span className="character__shadow" />
          <span className="character__feet" />
          <span className="character__arms" />
          <span className="character__torso" />
          <span className="character__head" />
          <span className="character__hair" />
          <span className="character__face" />
        </div>
      </div>

      <div className="character__props">
        {activity.props.map((propKey) => (
          <span key={propKey} className="character__prop">
            {ACTIVITY_PROP_EMOJIS[propKey] ?? '✨'}
          </span>
        ))}
      </div>
    </button>
  )
}
