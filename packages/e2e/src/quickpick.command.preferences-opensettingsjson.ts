import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'quickpick.command.preferences-opensettingsjson'

// Requires the editor integration that provides the Preferences: Open Settings command to Quick Pick.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, QuickPick, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await QuickPick.executeCommand('>Preferences: Open Settings')

  // act
  await QuickPick.selectIndex(0)

  // assert
  const quickPick = Locator('.QuickPick')
  await expect(quickPick).toBeHidden()
}
