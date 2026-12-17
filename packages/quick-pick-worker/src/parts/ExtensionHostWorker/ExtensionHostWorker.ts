type Rpc = { readonly invoke: (method: string, ...args: readonly unknown[]) => unknown }

const state: { rpc: Rpc | undefined } = {
  rpc: undefined,
}

export const set = (newRpc: Rpc): void => {
  state.rpc = newRpc
}

export const invoke = (method: string, ...args: readonly unknown[]): Promise<unknown> => {
  const { rpc } = state
  return rpc!.invoke(method, ...args) as Promise<unknown>
}

export const registerMockRpc = (
  commandMap: Readonly<Record<string, (...args: never[]) => unknown>>,
): { invocations: unknown[][]; [Symbol.dispose]: () => void } => {
  const { rpc: oldRpc } = state
  const invocations: unknown[][] = []
  state.rpc = {
    invoke(command: string, ...args: readonly unknown[]): unknown {
      invocations.push([command, ...args])
      return commandMap[command](...(args as never[]))
    },
  }
  return {
    invocations,
    [Symbol.dispose](): void {
      state.rpc = oldRpc
    },
  }
}
