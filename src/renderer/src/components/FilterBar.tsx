import type { TodoFilter } from '@shared/types'
import { Button } from '@renderer/components/ui/button'
import { useUIStore } from '@renderer/stores/uiStore'
import { cn } from '@renderer/lib/utils'

const filters: { value: TodoFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' }
]

export function FilterBar(): React.JSX.Element {
  const filter = useUIStore((state) => state.filter)
  const setFilter = useUIStore((state) => state.setFilter)

  return (
    <div className="flex gap-2">
      {filters.map((item) => (
        <Button
          key={item.value}
          variant={filter === item.value ? 'default' : 'outline'}
          size="sm"
          className={cn(filter !== item.value && 'text-zinc-600')}
          onClick={() => setFilter(item.value)}
        >
          {item.label}
        </Button>
      ))}
    </div>
  )
}
