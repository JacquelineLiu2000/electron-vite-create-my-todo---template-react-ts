import { motion } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import type { Todo } from '@shared/types'
import { Button } from '@renderer/components/ui/button'
import { Checkbox } from '@renderer/components/ui/checkbox'
import { cn } from '@renderer/lib/utils'
import { trpc } from '@renderer/lib/trpc'

interface TodoItemProps {
  todo: Todo
}

export function TodoItem({ todo }: TodoItemProps): React.JSX.Element {
  const utils = trpc.useUtils()
  const toggleTodo = trpc.todos.toggle.useMutation({
    onSuccess: () => void utils.todos.list.invalidate()
  })
  const deleteTodo = trpc.todos.delete.useMutation({
    onSuccess: () => void utils.todos.list.invalidate()
  })

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: -12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -16 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-sm"
    >
      <Checkbox
        checked={todo.done}
        onClick={() => toggleTodo.mutate({ id: todo.id })}
        disabled={toggleTodo.isPending}
      />
      <span className={cn('flex-1 text-sm', todo.done && 'text-zinc-400 line-through')}>
        {todo.text}
      </span>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => deleteTodo.mutate({ id: todo.id })}
        disabled={deleteTodo.isPending}
        aria-label="Delete"
      >
        <Trash2 className="h-4 w-4 text-zinc-500" />
      </Button>
    </motion.li>
  )
}
