import { test, expect } from '@jest/globals'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as InputName from '../src/parts/InputName/InputName.ts'
import * as RenderFocus from '../src/parts/RenderFocus/RenderFocus.ts'

test.each([
  { name: 'renderFocus', value: true },
  { name: 'renders focus when focused is true', value: true },
  { name: 'renders focus when focused is false', value: false },
] as const)('$name', ({ value }) => {
  const oldState = CreateDefaultState.createDefaultState()
  const newState = {
    ...CreateDefaultState.createDefaultState(),
    focused: value,
  }

  const result = RenderFocus.renderFocus(oldState, newState)

  expect(result).toStrictEqual(['Viewlet.focusElementByName', newState.uid, InputName.QuickPickInput])
})

test('handles different uid', () => {
  const oldState = CreateDefaultState.createDefaultState()
  const newState = {
    ...CreateDefaultState.createDefaultState(),
    focused: true,
    uid: 2,
  }

  const result = RenderFocus.renderFocus(oldState, newState)

  expect(result).toStrictEqual(['Viewlet.focusElementByName', newState.uid, InputName.QuickPickInput])
})
