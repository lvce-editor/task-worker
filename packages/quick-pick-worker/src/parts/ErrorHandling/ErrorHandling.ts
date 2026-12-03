import { RendererWorker } from '@lvce-editor/rpc-registry'

export const handleError = async (error: unknown, notify = true, prefix = ''): Promise<void> => {
  console.error(error)
}

export const showErrorDialog = async (error: unknown): Promise<void> => {
  const { code, message, name, stack } = error as Readonly<{ code?: string; message?: string; name?: string; stack?: string }>
  const errorInfo = {
    code,
    message,
    name,
    stack,
  }
  await RendererWorker.showErrorDialog(errorInfo)
}

export const warn = (...args: readonly unknown[]): void => {
  console.warn(...args)
}
