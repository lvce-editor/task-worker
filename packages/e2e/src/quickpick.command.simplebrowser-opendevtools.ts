import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'quickpick.command.simplebrowser-opendevtools'

// Requires the editor integration that provides the Simple Browser: Open Dev Devtools command to Quick Pick.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, QuickPick, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await QuickPick.executeCommand('>Simple Browser: Open Dev Devtools')

  // act
  await QuickPick.selectIndex(0)

  // assert
  const quickPick = Locator('.QuickPick')
  await expect(quickPick).toBeHidden()
}
