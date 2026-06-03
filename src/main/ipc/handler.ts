import { ipcMain, type IpcMainEvent } from 'electron'
import type { Operation } from '@trpc/client'
import {
  callTRPCProcedure as callProcedure,
  getErrorShape,
  getTRPCErrorFromUnknown,
  transformTRPCResponse
} from '@trpc/server'
import type { TRPCResponseMessage } from '@trpc/server/rpc'
import { ELECTRON_TRPC_CHANNEL } from '@shared/trpc/constants'
import type { appRouter, Context } from '@shared/trpc/router'

type AppRouter = typeof appRouter

type TRPCRequest =
  | { method: 'request'; operation: Operation }
  | { method: 'subscription.stop'; id: number }

export function registerTrpcIpcHandler(options: {
  router: AppRouter
  createContext: () => Context
}): void {
  ipcMain.on(ELECTRON_TRPC_CHANNEL, (event, message: TRPCRequest) => {
    void handleTrpcMessage({ ...options, event, message })
  })
}

async function handleTrpcMessage(options: {
  router: AppRouter
  createContext: () => Context
  event: IpcMainEvent
  message: TRPCRequest
}): Promise<void> {
  const { router, createContext, event, message } = options

  if (message.method === 'subscription.stop') {
    return
  }

  const { type, input: serializedInput, path, id } = message.operation
  const input = serializedInput
    ? router._def._config.transformer.input.deserialize(serializedInput)
    : undefined

  const ctx = createContext()

  const respond = (response: TRPCResponseMessage): void => {
    if (event.sender.isDestroyed()) return
    event.reply(ELECTRON_TRPC_CHANNEL, transformTRPCResponse(router._def._config, response))
  }

  try {
    const result = await callProcedure({
      router,
      path,
      type,
      ctx,
      getRawInput: async () => input,
      signal: undefined
    })

    respond({
      id,
      result: {
        type: 'data',
        data: result
      }
    })
  } catch (cause) {
    const error = getTRPCErrorFromUnknown(cause)
    console.error(`[tRPC] error ${type} ${path}:`, error.message)

    respond({
      id,
      error: getErrorShape({
        config: router._def._config,
        error,
        type,
        path,
        input,
        ctx
      })
    })
  }
}
