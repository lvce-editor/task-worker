import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'quickpick.command.explorer-expandrecursively'

// Requires the editor integration that provides the Explorer: Expand Recursively command to Quick Pick.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, QuickPick, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await QuickPick.executeCommand('>Explorer: Expand Recursively')

  // act
  await QuickPick.selectIndex(0)

  // assert
  const quickPick = Locator('.QuickPick')
  await expect(quickPick).toBeHidden()
}
