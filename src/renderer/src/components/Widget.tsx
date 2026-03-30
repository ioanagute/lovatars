import Character from './Character'
import Scene from './Scene'
import { CHARACTER_IDS } from '../../../shared/widget'
import { widgetDesktop } from '../lib/widgetDesktop'
import { useWidgetDrag } from '../hooks/useWidgetDrag'
import { useWidgetStore } from '../store/widgetStore'

export default function Widget() {
  const activities = useWidgetStore((state) => state.activities)
  const hydrated = useWidgetStore((state) => state.hydrated)
  const beginDrag = useWidgetDrag()

  return (
    <main className="app-shell">
      <section className="widget" onPointerDown={beginDrag}>
        <Scene />

        <div className="widget__floating-controls">
          <button
            type="button"
            className="widget__control"
            aria-label="Minimize widget"
            title="Minimize widget"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => {
              void widgetDesktop.minimizeWindow()
            }}
          >
            <span className="widget__control-icon" aria-hidden="true">
              _
            </span>
          </button>

          <button
            type="button"
            className="widget__control widget__control--close"
            aria-label="Close widget"
            title="Close widget"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => {
              void widgetDesktop.quitApp()
            }}
          >
            <span className="widget__control-icon" aria-hidden="true">
              X
            </span>
          </button>
        </div>

        <div className="widget__topbar">
          <div className="widget__marquee">
            <span className="widget__title">Couple Desktop Loop</span>
            <span className="widget__subtitle">{hydrated ? 'Right-click a character to switch the vibe.' : 'Warming up the room...'}</span>
          </div>
        </div>

        <div className="widget__characters">
          {CHARACTER_IDS.map((characterId, index) => (
            <Character
              key={characterId}
              characterId={characterId}
              activityId={activities[characterId]}
              align={index === 0 ? 'left' : 'right'}
            />
          ))}
        </div>
      </section>
    </main>
  )
}
