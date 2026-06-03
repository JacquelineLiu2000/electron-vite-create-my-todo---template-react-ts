import { useState, type FormEvent } from 'react'
import { Button } from '@renderer/components/ui/button'
import { Input } from '@renderer/components/ui/input'
import { trpc } from '@renderer/lib/trpc'

export function TodoInput(): React.JSX.Element {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const utils = trpc.useUtils()
  const addTodo = trpc.todos.add.useMutation({
    onSuccess: async () => {
      setText('')
      setError('')
      await utils.todos.list.invalidate()
    },
    onError: (err) => {
      setError(err.message || 'Failed to add todo')
    }
  })

  const handleSubmit = (event: FormEvent): void => {
    event.preventDefault()
    const value = text.trim()
    if (!value) {
      setError('Please enter a todo')
      return
    }
    setError('')
    addTodo.mutate({ text: value })
  }

  return (
    <div className="space-y-2">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            if (error) setError('')
          }}
          placeholder="What needs to be done?"
          disabled={addTodo.isPending}
        />
        <Button type="submit" disabled={addTodo.isPending}>
          Add
        </Button>
      </form>
      {error ? <p className="text-sm text-red-500">{error}</p> : null}
    </div>
  )
}
