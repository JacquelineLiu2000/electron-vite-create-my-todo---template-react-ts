import { describe, expect, it } from 'vitest'
import { filterTodos } from '@shared/types'

describe('filterTodos', () => {
  const todos = [
    { id: '1', text: 'Buy milk', done: false },
    { id: '2', text: 'Write docs', done: true },
    { id: '3', text: 'Go running', done: false }
  ]

  it('returns all todos when filter is all', () => {
    expect(filterTodos(todos, 'all')).toHaveLength(3)
  })

  it('returns only active todos', () => {
    expect(filterTodos(todos, 'active')).toEqual([
      { id: '1', text: 'Buy milk', done: false },
      { id: '3', text: 'Go running', done: false }
    ])
  })

  it('returns only completed todos', () => {
    expect(filterTodos(todos, 'completed')).toEqual([
      { id: '2', text: 'Write docs', done: true }
    ])
  })
})
