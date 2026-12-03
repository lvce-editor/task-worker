import type { QuickPickState } from '../QuickPickState/QuickPickState.ts'
import * as RenderMethod from '../RenderMethod/RenderMethod.ts'

export const renderCursorOffset = (
  _oldState: QuickPickState,
  newState: QuickPickState,
): readonly [method: string, uid: number, type: string, value: number] => {
  return ['Viewlet.send', newState.uid, /* method */ RenderMethod.SetCursorOffset, /* cursorOffset */ newState.cursorOffset]
}
