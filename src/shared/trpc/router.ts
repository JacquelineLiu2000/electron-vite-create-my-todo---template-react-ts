import { randomUUID } from 'crypto'
import { initTRPC } from '@trpc/server'
import { z } from 'zod'
import { Todo, USER_ID } from '@shared/types'

const todosByUser = new Map<string, Todo[]>()
todosByUser.set(USER_ID, [])

export type Context = { userId: string }

export function createContext(): Context {
  return { userId: USER_ID }
}

const t = initTRPC.context<Context>().create()

const logMiddleware = t.middleware(async ({ path, type, next }) => {
  console.log(`[tRPC] ${type} ${path}`)
  return next()
})

const procedure = t.procedure.use(logMiddleware)

export const appRouter = t.router({
  todos: t.router({
    list: procedure.query(({ ctx }) => {
      return todosByUser.get(ctx.userId) ?? []
    }),

    add: procedure
      .input(z.object({ text: z.string().min(1).max(200) }))
      .mutation(({ ctx, input }) => {
        const todos = todosByUser.get(ctx.userId) ?? []
        const todo: Todo = { id: randomUUID(), text: input.text.trim(), done: false }
        todos.unshift(todo)
        todosByUser.set(ctx.userId, todos)
        return todo
      }),

    toggle: procedure.input(z.object({ id: z.string() })).mutation(({ ctx, input }) => {
      const todos = todosByUser.get(ctx.userId) ?? []
      const todo = todos.find((item) => item.id === input.id)
      if (!todo) throw new Error('Todo not found')
      todo.done = !todo.done
      return todo
    }),

    delete: procedure.input(z.object({ id: z.string() })).mutation(({ ctx, input }) => {
      const todos = todosByUser.get(ctx.userId) ?? []
      const next = todos.filter((item) => item.id !== input.id)
      todosByUser.set(ctx.userId, next)
      return { id: input.id }
    })
  })
})

export type AppRouter = typeof appRouter
