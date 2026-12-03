import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'quickpick.command.developer-measurelatencybetweensharedprocessandrendererprocess'

// Requires the editor integration that provides the Developer: Measure Latency Between Shared Process and Renderer Process command to Quick Pick.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, QuickPick, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await QuickPick.executeCommand('>Developer: Measure Latency Between Shared Process and Renderer Process')

  // act
  await QuickPick.selectIndex(0)

  // assert
  const quickPick = Locator('.QuickPick')
  await expect(quickPick).toBeHidden()
}
