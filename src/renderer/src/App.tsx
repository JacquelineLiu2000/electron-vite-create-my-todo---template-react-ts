import { TodoInput } from '@renderer/components/TodoInput'
import { TodoList } from '@renderer/components/TodoList'
import { FilterBar } from '@renderer/components/FilterBar'

export default function App(): React.JSX.Element {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col gap-6 bg-zinc-50 p-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">My Todo</h1>
        <p className="text-sm text-zinc-500">Electron + tRPC over IPC · user demo-user</p>
      </header>

      <TodoInput />
      <FilterBar />
      <TodoList />
    </div>
  )
}
