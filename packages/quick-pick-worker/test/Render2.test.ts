import { beforeEach, expect, jest, test } from '@jest/globals'
import { WhenExpression } from '@lvce-editor/constants'
import { createMockRpc } from '@lvce-editor/rpc'
import { RendererProcess } from '@lvce-editor/rpc-registry'
import type { QuickPickState } from '../src/parts/QuickPickState/QuickPickState.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffType from '../src/parts/DiffType/DiffType.ts'
import * as QuickPickStates from '../src/parts/QuickPickStates/QuickPickStates.ts'
import * as Render2 from '../src/parts/Render2/Render2.ts'

beforeEach(() => {
  QuickPickStates.clear()
})

const createState = (focusedIndex: number): QuickPickState => {
  return {
    ...CreateDefaultState.createDefaultState(),
    focusedIndex,
  }
}

test('render2 returns empty array when oldState equals newState', async () => {
  const uid = 1
  const state = createState(0)
  QuickPickStates.set(uid, state, state)
  const diffResult: readonly number[] = [DiffType.RenderValue, DiffType.RenderFocus]
  const result = await Render2.render2(uid, diffResult)
  expect(result).toStrictEqual([])
})

test('render2 calls applyRender and returns commands when states differ', async () => {
  const uid = 2
  const oldState = createState(0)
  const newState = createState(1)
  QuickPickStates.set(uid, oldState, newState)
  const diffResult: readonly number[] = [DiffType.RenderFocusedIndex]
  const result = await Render2.render2(uid, diffResult)
  // focusedIndex changed, so diff2 also reports an incremental render of the items
  expect(result).toStrictEqual([['Viewlet.setPatches', newState.uid, []]])
  const { newState: updatedNewState, oldState: updatedOldState } = QuickPickStates.get(uid)
  expect(updatedOldState).toBe(newState)
  expect(updatedNewState).toBe(newState)
})

test('render2 updates QuickPickStates and returns commands when states differ', async () => {
  const uid = 3
  const oldState = createState(0)
  const newState = {
    ...oldState,
    focused: true,
    uid: 3,
  }
  QuickPickStates.set(uid, oldState, newState)
  const diffResult: readonly number[] = [DiffType.RenderFocus]
  const result = await Render2.render2(uid, diffResult)
  expect(result).toStrictEqual([
    ['Viewlet.setFocusContext', uid, WhenExpression.FocusQuickPickInput],
    ['Viewlet.focusElementByName', uid, 'QuickPickInput'],
  ])
  const { newState: updatedNewState, oldState: updatedOldState } = QuickPickStates.get(uid)
  expect(updatedOldState).toBe(newState)
  expect(updatedNewState).toBe(newState)
})

test('render2 handles multiple diff types when states differ', async () => {
  const uid = 4
  const oldState = createState(0)
  const newState = {
    ...oldState,
    focused: true,
    uid: 4,
    value: 'test-value',
  }
  QuickPickStates.set(uid, oldState, newState)
  const diffResult: readonly number[] = [DiffType.RenderValue, DiffType.RenderFocus]
  const result = await Render2.render2(uid, diffResult)
  expect(result).toStrictEqual([
    ['Viewlet.setValueByName', uid, 'QuickPickInput', 'test-value'],
    ['Viewlet.setFocusContext', uid, WhenExpression.FocusQuickPickInput],
    ['Viewlet.focusElementByName', uid, 'QuickPickInput'],
  ])
  const { newState: updatedNewState, oldState: updatedOldState } = QuickPickStates.get(uid)
  expect(updatedOldState).toBe(newState)
  expect(updatedNewState).toBe(newState)
})

test('render2 queues renderer commands and returns a lightweight commit marker', async () => {
  const queueCommands = jest.fn((_uid: number, _commands: readonly unknown[]) => 17)
  RendererProcess.set(createMockRpc({ commandMap: { 'Viewlet.queueCommands': queueCommands } }))
  const uid = 5
  const oldState = createState(0)
  const newState = {
    ...oldState,
    uid,
    value: 'test-value',
  }
  QuickPickStates.set(uid, oldState, newState)

  const result = await Render2.render2(uid, [DiffType.RenderValue])

  expect(queueCommands).toHaveBeenCalledWith(uid, [['Viewlet.setValueByName', uid, 'QuickPickInput', 'test-value']])
  expect(result).toStrictEqual([['Viewlet.commitPending', uid, 17]])
})

test('focus context is established before the direct render becomes interactive', async () => {
  const queueCommands = jest.fn((_uid: number, _commands: readonly unknown[]) => 18)
  RendererProcess.set(createMockRpc({ commandMap: { 'Viewlet.queueCommands': queueCommands } }))
  const uid = 6
  const oldState = { ...CreateDefaultState.createDefaultState(), uid }
  const newState = { ...oldState, focused: true }
  QuickPickStates.set(uid, oldState, newState)

  const commands = await Render2.render2(uid, [DiffType.RenderFocus])

  expect(queueCommands).toHaveBeenCalledWith(uid, [['Viewlet.focusElementByName', uid, 'QuickPickInput']])
  expect(commands).toStrictEqual([
    ['Viewlet.setFocusContext', uid, WhenExpression.FocusQuickPickInput],
    ['Viewlet.commitPending', uid, 18],
  ])
})
