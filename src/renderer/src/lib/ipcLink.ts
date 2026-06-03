import { Operation, TRPCClientError, type TRPCLink } from '@trpc/client'
import type { AnyRouter } from '@trpc/server'
import type { TRPCResponseMessage } from '@trpc/server/rpc'
import { observable } from '@trpc/server/observable'

type ElectronTRPC = {
  sendMessage: (operation: unknown) => void
  onMessage: (callback: (response: TRPCResponseMessage) => void) => void
}

const identity = {
  serialize: (data: unknown) => data,
  deserialize: (data: unknown) => data
}

function getElectronTRPC(): ElectronTRPC {
  const electronTRPC = (globalThis as typeof globalThis & { electronTRPC?: ElectronTRPC })
    .electronTRPC

  if (!electronTRPC) {
    throw new Error(
      'Could not find `electronTRPC` global. Check that `exposeElectronTRPC` has been called in your preload file.'
    )
  }

  return electronTRPC
}

function transformResult(response: TRPCResponseMessage) {
  if ('error' in response) {
    return {
      ok: false as const,
      error: {
        ...response,
        error: identity.deserialize(response.error)
      }
    }
  }

  return {
    ok: true as const,
    result: {
      ...response.result,
      ...((!response.result.type || response.result.type === 'data') && {
        type: 'data' as const,
        data: identity.deserialize(response.result.data)
      })
    }
  }
}

class IPCClient {
  #pendingRequests = new Map<string | number, { callbacks: {
    next: (response: TRPCResponseMessage) => void
    error: (err: unknown) => void
    complete: () => void
  } }>()
  #electronTRPC = getElectronTRPC()

  constructor() {
    this.#electronTRPC.onMessage((response) => {
      const request = response.id && this.#pendingRequests.get(response.id)
      if (!request) return

      request.callbacks.next(response)

      if ('result' in response && response.result.type === 'stopped') {
        request.callbacks.complete()
      }
    })
  }

  request(
    op: Operation,
    callbacks: {
      next: (response: TRPCResponseMessage) => void
      error: (err: unknown) => void
      complete: () => void
    }
  ) {
    this.#pendingRequests.set(op.id, { callbacks })
    this.#electronTRPC.sendMessage({ method: 'request', operation: op })

    return () => {
      this.#pendingRequests.delete(op.id)
      callbacks.complete()

      if (op.type === 'subscription') {
        this.#electronTRPC.sendMessage({
          id: op.id,
          method: 'subscription.stop'
        })
      }
    }
  }
}

/** tRPC v11-compatible IPC link for electron-trpc */
export function ipcLink<TRouter extends AnyRouter>(): TRPCLink<TRouter> {
  return () => {
    const client = new IPCClient()

    return ({ op }) =>
      observable((observer) => {
        const operation: Operation = {
          ...op,
          input: identity.serialize(op.input)
        }

        const unsubscribe = client.request(operation, {
          error(err) {
            observer.error(err as TRPCClientError<TRouter>)
            unsubscribe()
          },
          complete() {
            observer.complete()
          },
          next(response) {
            const transformed = transformResult(response)

            if (!transformed.ok) {
              observer.error(TRPCClientError.from(transformed.error))
              return
            }

            observer.next({ result: transformed.result as never })

            if (op.type !== 'subscription') {
              unsubscribe()
              observer.complete()
            }
          }
        })

        return () => unsubscribe()
      })
  }
}
