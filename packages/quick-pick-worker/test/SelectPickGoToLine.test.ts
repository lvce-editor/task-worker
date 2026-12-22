import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import * as QuickPickReturnValue from '../src/parts/QuickPickReturnValue/QuickPickReturnValue.ts'
import * as SelectPickGoToLine from '../src/parts/SelectPickGoToLine/SelectPickGoToLine.ts'

test.each([
  { name: 'selectPick with :value parses line and navigates to position', value2: ':5', value3: 4 },
  { name: 'selectPick with :value handles line 1', value2: ':1', value3: 0 },
  { name: 'selectPick with :value handles large line numbers', value2: ':100', value3: 99 },
] as const)('$name', async ({ value2, value3 }) => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Editor.cursorSet': () => {},
    'Editor.handleFocus': () => {},
  })

  const item = { label: '1' }
  const value = value2

  const result = await SelectPickGoToLine.selectPick(item, value)

  expect(mockRpc.invocations).toStrictEqual([['Editor.cursorSet', value3, 0], ['Editor.handleFocus']])
  expect(result.command).toBe(QuickPickReturnValue.Hide)
})
