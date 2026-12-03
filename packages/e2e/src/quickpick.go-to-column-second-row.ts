import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'quickpick.go-to-column-second-row'

// Requires the integrated Quick Pick and workspace filesystem fixtures.
export const skip = 1

export const test: Test = async ({ Editor, expect, FileSystem, Locator, Main, QuickPick, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/a.txt`, 'abc\ndef')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/a.txt`)
  await QuickPick.open()
  // eslint-disable-next-line sonarjs/no-hardcoded-ip
  await QuickPick.setValue('::7')
  const label = Locator('.QuickPickItemLabel')
  await expect(label).toBeVisible()
  await expect(label).toHaveText(`Press 'Enter' to go to line 2 column 4`)

  // act
  await QuickPick.selectIndex(0)

  // assert
  await Editor.shouldHaveSelections(new Uint32Array([1, 3, 1, 3]))
}
