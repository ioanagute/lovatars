import { startTransition, useEffect } from 'react'
import Widget from './components/Widget'
import { widgetDesktop } from './lib/widgetDesktop'
import { useWidgetStore } from './store/widgetStore'

export default function App() {
  const hydrate = useWidgetStore((state) => state.hydrate)
  const setActivity = useWidgetStore((state) => state.setActivity)

  useEffect(() => {
    let active = true

    const load = async (): Promise<void> => {
      await widgetDesktop.setup()

      const initialState = await widgetDesktop.getInitialState()
      if (!active || !initialState) {
        return
      }

      startTransition(() => {
        hydrate(initialState)
      })
    }

    void load()

    const unsubscribe = widgetDesktop.onActivitySelected((event) => {
      startTransition(() => {
        setActivity(event.characterId, event.activityId)
      })
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [hydrate, setActivity])

  return <Widget />
}
