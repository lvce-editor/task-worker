import { expect, test } from '@jest/globals'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as InputName from '../src/parts/InputName/InputName.ts'
import * as RenderValue from '../src/parts/RenderValue/RenderValue.ts'

test.each([
  { name: 'renders value', value2: 'test value', value3: 'test value' },
  { name: 'renders empty value', value2: '', value3: '' },
  { name: 'handles different values', value2: 'another value', value3: 'another value' },
  { name: 'handles special characters in value', value2: 'test@example.com', value3: 'test@example.com' },
] as const)('$name', ({ value2, value3 }) => {
  const oldState = CreateDefaultState.createDefaultState()
  const newState = {
    ...CreateDefaultState.createDefaultState(),
    value: value2,
  }

  expect(RenderValue.renderValue(oldState, newState)).toStrictEqual(['Viewlet.setValueByName', newState.uid, InputName.QuickPickInput, value3])
})
