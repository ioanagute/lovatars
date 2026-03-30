import type { PointerEvent as ReactPointerEvent } from 'react'
import { widgetDesktop } from '../lib/widgetDesktop'

export function useWidgetDrag() {
  return async (event: ReactPointerEvent<HTMLElement>) => {
    if (event.button !== 0) {
      return
    }

    await widgetDesktop.startWindowDrag()
  }
}
