import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'quickpick.command.developer-toggledevelopertools'

// Requires the editor integration that provides the Developer: Toggle Developer Tools command to Quick Pick.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, QuickPick, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await QuickPick.executeCommand('>Developer: Toggle Developer Tools')

  // act
  await QuickPick.selectIndex(0)

  // assert
  const quickPick = Locator('.QuickPick')
  await expect(quickPick).toBeHidden()
}
