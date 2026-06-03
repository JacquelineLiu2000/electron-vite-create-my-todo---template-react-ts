export interface Todo {
  id: string
  text: string
  done: boolean
}

export type TodoFilter = 'all' | 'active' | 'completed'

export const USER_ID = 'demo-user'

export function filterTodos(todos: Todo[], filter: TodoFilter): Todo[] {
  if (filter === 'active') return todos.filter((t) => !t.done)
  if (filter === 'completed') return todos.filter((t) => t.done)
  return todos
}
