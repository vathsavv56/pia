import { HugeiconsIcon } from '@hugeicons/react'
import {
  CheckmarkSquare02Icon,
  Delete02Icon,
  SolidLine02Icon,
} from '@hugeicons/core-free-icons'
import { cn } from '@/utils/cn'
import { useDraft, useDraftActions } from '@/context/requestStore'
import type { ListKey } from '@/types/request.type'

const inputStyles =
  'w-full min-w-0 rounded-md bg-transparent px-2 py-1.5 text-base transition-colors placeholder:text-white/35 focus:bg-white/[0.04] focus:ring-1 focus:ring-blue-400 focus:outline-none sm:py-2 sm:text-sm'

const KeyValueList = ({ list }: { list: ListKey }) => {
  const rows = useDraft((draft) => draft[list])
  const { updateRow, toggleRow, removeRow } = useDraftActions()

  return (
    <div
      role="group"
      aria-label={list === 'params' ? 'Query parameters' : 'Request headers'}
      className="h-full w-full scrollbar-none overflow-y-auto text-white"
    >
      <div className="flex flex-col gap-0.5 p-2">
        {rows.map((row, index) => (
          <div
            key={row.id}
            className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-1 gap-y-0.5 rounded-md px-1 py-1 transition-colors hover:bg-white/[0.04] sm:grid-cols-[auto_1fr_1fr_auto] sm:gap-x-1 sm:px-1.5 sm:py-0.5"
          >
            <button
              type="button"
              aria-pressed={row.isIncluded}
              aria-label={`Include ${row.keyP || `row ${index + 1}`}`}
              onClick={() => toggleRow(list, row.id)}
              className="row-span-2 flex size-5 shrink-0 items-center justify-center rounded-sm transition-colors hover:bg-white/[0.07] focus-visible:ring-1 focus-visible:ring-blue-400 focus-visible:outline-none sm:row-span-1"
            >
              <HugeiconsIcon
                icon={row.isIncluded ? CheckmarkSquare02Icon : SolidLine02Icon}
                size={14}
                className={row.isIncluded ? 'text-green-400' : 'text-white/35'}
                aria-hidden
              />
            </button>

            <input
              type="text"
              aria-label={`Key ${index + 1}`}
              className={cn(
                inputStyles,
                'col-start-2 row-start-1 text-emerald-400',
              )}
              placeholder="Key"
              value={row.keyP}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                updateRow(list, row.id, { keyP: e.target.value })
              }
            />

            <input
              type="text"
              aria-label={`Value ${index + 1}`}
              className={cn(
                inputStyles,
                'col-start-2 row-start-2 text-yellow-400 sm:col-start-3 sm:row-start-1',
              )}
              placeholder="Value"
              value={row.value}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                updateRow(list, row.id, { value: e.target.value })
              }
            />

            <button
              type="button"
              aria-label={`Delete ${row.keyP || `row ${index + 1}`}`}
              onClick={() => removeRow(list, row.id)}
              className="col-start-3 row-start-1 flex size-5 shrink-0 items-center justify-center rounded-sm text-white/40 opacity-45 transition hover:bg-white/10 hover:text-white focus-visible:opacity-100 focus-visible:ring-1 focus-visible:ring-blue-400 focus-visible:outline-none sm:col-start-4 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
            >
              <HugeiconsIcon icon={Delete02Icon} size={14} aria-hidden />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default KeyValueList
