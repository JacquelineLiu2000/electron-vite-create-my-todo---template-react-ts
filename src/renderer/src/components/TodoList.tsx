import { AnimatePresence } from 'framer-motion'
import { filterTodos } from '@shared/types'
import { useUIStore } from '@renderer/stores/uiStore'
import { trpc } from '@renderer/lib/trpc'
import { TodoItem } from '@renderer/components/TodoItem'

export function TodoList(): React.JSX.Element {
  const filter = useUIStore((state) => state.filter)
  const { data: todos = [], isPending, isFetching, error } = trpc.todos.list.useQuery()
  const visibleTodos = filterTodos(todos, filter)

  if (isPending) {
    return <p className="text-sm text-zinc-500">Loading...</p>
  }

  if (error) {
    return <p className="text-sm text-red-500">Failed to load todos: {error.message}</p>
  }

  if (visibleTodos.length === 0) {
    return <p className="text-sm text-zinc-500">No todos yet</p>
  }

  return (
    <div className="space-y-2">
      {isFetching ? <p className="text-xs text-zinc-400">Updating...</p> : null}
      <ul className="space-y-2">
      <AnimatePresence initial={false}>
        {visibleTodos.map((todo) => (
          <TodoItem key={todo.id} todo={todo} />
        ))}
      </AnimatePresence>
      </ul>
    </div>
  )
}
