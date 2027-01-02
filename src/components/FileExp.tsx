import {
  AddCircleIcon,
  ArrowDown01Icon,
  Delete02Icon,
  Edit02Icon,
  File02Icon,
  Folder01Icon,
  FolderPlusIcon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { NavLink } from 'react-router'
import { useEffect, useRef, useState } from 'react'
import { useCollectionStore } from '@/context/collectionStore'
import type { FileNode } from '@/types/collection.type'
import { cn } from '@/utils/cn'

/** Actions used by every row, collected once per row. */
const useTreeActions = () => {
  const addNode = useCollectionStore((s) => s.addNode)
  const renameNode = useCollectionStore((s) => s.renameNode)
  const removeTreeNode = useCollectionStore((s) => s.removeTreeNode)
  const openTab = useCollectionStore((s) => s.openTab)
  return { addNode, renameNode, removeTreeNode, openTab }
}

interface ActionButtonProps {
  label: string
  icon: typeof Edit02Icon
  onClick: () => void
}

const ActionButton = ({ label, icon, onClick }: ActionButtonProps) => (
  <button
    type="button"
    aria-label={label}
    tabIndex={-1}
    className="flex size-5 shrink-0 items-center justify-center rounded-md text-white/40 opacity-0 transition group-hover:opacity-100 hover:bg-white/10 hover:text-white focus-visible:opacity-100 focus-visible:ring-1 focus-visible:ring-blue-400 focus-visible:outline-none"
    onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
      // Both are needed. stopPropagation stops the React handlers above us,
      // but a button nested in an <a> still runs the browser's default action,
      // which is a full page navigation — that is what was reloading the app.
      e.stopPropagation()
      e.preventDefault()
      onClick()
    }}
  >
    <HugeiconsIcon icon={icon} size={13} aria-hidden />
  </button>
)

interface RenameInputProps {
  initial: string
  onCommit: (name: string) => void
  onCancel: () => void
}

const RenameInput = ({ initial, onCommit, onCancel }: RenameInputProps) => {
  const [value, setValue] = useState<string>(initial)
  const ref = useRef<HTMLInputElement>(null)
  // Enter and blur both fire on the way out. Only the first one counts.
  const done = useRef(false)

  const finish = (commit: boolean) => {
    if (done.current) return
    done.current = true
    if (commit) onCommit(value)
    else onCancel()
  }

  useEffect(() => {
    ref.current?.focus()
    ref.current?.select()
  }, [])

  return (
    <input
      ref={ref}
      type="text"
      aria-label="Node name"
      spellCheck={false}
      className="min-w-0 flex-1 rounded-md border border-blue-400/60 bg-white/10 px-1.5 py-0.5 text-sm text-white focus:outline-none"
      value={value}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
        setValue(e.target.value)
      }
      onBlur={() => finish(true)}
      onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
        // Never let these reach the row, which would toggle or navigate.
        e.stopPropagation()
        if (e.key === 'Enter') {
          e.preventDefault()
          finish(true)
        }
        if (e.key === 'Escape') {
          e.preventDefault()
          finish(false)
        }
      }}
    />
  )
}

interface NodeProps {
  node: FileNode
  depth: number
}

const Node = ({ node, depth }: NodeProps) => {
  const [expand, setExpand] = useState<boolean>(false)
  const [isRenaming, setIsRenaming] = useState<boolean>(false)
  const { addNode, renameNode, removeTreeNode, openTab } = useTreeActions()

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (isRenaming) return
    const items = Array.from(
      document.querySelectorAll<HTMLElement>('#file-tree [role="treeitem"]'),
    )
    const index = items.indexOf(e.currentTarget)

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        items[index + 1]?.focus()
        break
      case 'ArrowUp':
        e.preventDefault()
        items[index - 1]?.focus()
        break
      case 'ArrowRight':
        if (node.isFolder && !expand) {
          e.preventDefault()
          setExpand(true)
        }
        break
      case 'ArrowLeft':
        if (node.isFolder && expand) {
          e.preventDefault()
          setExpand(false)
        }
        break
      case 'Home':
        e.preventDefault()
        items[0]?.focus()
        break
      case 'End':
        e.preventDefault()
        items[items.length - 1]?.focus()
        break
      default:
        break
    }
  }

  const icon = node.isFolder ? (
    <>
      <HugeiconsIcon
        icon={ArrowDown01Icon}
        size={14}
        aria-hidden
        className={cn(
          'mr-1 shrink-0 text-white/40 transition-transform duration-200',
          expand ? 'rotate-0' : '-rotate-90',
        )}
      />
      <HugeiconsIcon
        icon={Folder01Icon}
        size={16}
        aria-hidden
        className="mr-2 shrink-0 text-blue-400"
      />
    </>
  ) : (
    <>
      <div className="mr-1 w-3.5 shrink-0" aria-hidden />
      <HugeiconsIcon
        icon={File02Icon}
        size={16}
        aria-hidden
        className="mr-2 shrink-0 text-white/40"
      />
    </>
  )

  const actions = (
    <div
      className={cn(
        'ml-auto flex shrink-0 items-center gap-0.5 pr-1 pl-1',
        !isRenaming &&
          'opacity-0 group-hover:opacity-100 focus-within:opacity-100',
      )}
    >
      {node.isFolder && (
        <ActionButton
          label={`New request inside ${node.name}`}
          icon={AddCircleIcon}
          onClick={() => addNode(node.id, false)}
        />
      )}
      <ActionButton
        label={`New folder inside ${node.name}`}
        icon={FolderPlusIcon}
        onClick={() => addNode(node.id, true)}
      />
      <ActionButton
        label={`Rename ${node.name}`}
        icon={Edit02Icon}
        onClick={() => setIsRenaming(true)}
      />
      <ActionButton
        label={`Delete ${node.name}`}
        icon={Delete02Icon}
        onClick={() => removeTreeNode(node.id)}
      />
    </div>
  )

  const label = isRenaming ? (
    <RenameInput
      initial={node.name}
      onCommit={(name) => {
        renameNode(node.id, name)
        setIsRenaming(false)
      }}
      onCancel={() => setIsRenaming(false)}
    />
  ) : (
    <span className="truncate">{node.name}</span>
  )

  const sharedClassName =
    'group flex w-full min-w-0 cursor-pointer items-center rounded-md py-1.5 pr-1 text-sm text-white/70 transition-colors select-none hover:bg-white/[0.07] hover:text-white focus-visible:ring-1 focus-visible:ring-blue-400 focus-visible:outline-none'

  if (node.isFolder) {
    return (
      <div className="w-full min-w-0" role="none">
        <div className="group flex w-full min-w-0 items-center rounded-md">
          <div
            role="treeitem"
            aria-level={depth + 1}
            aria-expanded={expand}
            tabIndex={0}
            className={cn(sharedClassName, 'min-w-0 flex-1')}
            style={{ paddingLeft: `${depth * 12 + 8}px` }}
            onClick={() => setExpand((prev) => !prev)}
            onKeyDown={handleKeyDown}
          >
            {icon}
            {label}
          </div>
          {actions}
        </div>

        {expand && node.child && node.child.length > 0 && (
          <div role="group" className="flex w-full min-w-0 flex-col">
            {node.child.map((child) => (
              <Node key={child.id} node={child} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="w-full min-w-0" role="none">
      {/* While renaming, the row must not be a link. A text input nested
          inside an <a> is invalid markup, and the browser and the router
          disagree about whether a click means "focus this" or "go there" —
          which navigated away and lost the edit. */}
      {isRenaming ? (
        <div
          role="treeitem"
          aria-level={depth + 1}
          className={cn(sharedClassName, 'cursor-default')}
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
          onClick={(e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation()}
        >
          {icon}
          {label}
          {actions}
        </div>
      ) : (
        <NavLink
          to={`/req/${node.id}`}
          role="treeitem"
          aria-level={depth + 1}
          tabIndex={0}
          className={({ isActive }) =>
            cn(
              sharedClassName,
              isActive ? 'bg-white/10 text-white' : 'text-white/70',
            )
          }
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
          onClick={() => openTab(node.id)}
          onKeyDown={handleKeyDown}
        >
          {icon}
          {label}
          {actions}
        </NavLink>
      )}
    </div>
  )
}

const FileExp = ({
  fileExpIsOpen,
  onClose,
}: {
  fileExpIsOpen: boolean
  onClose: () => void
}) => {
  const nodes = useCollectionStore((s) => s.nodes)
  const { addNode } = useTreeActions()

  return (
    <>
      {fileExpIsOpen && (
        <button
          type="button"
          aria-label="Close file explorer"
          onClick={onClose}
          className="absolute inset-y-0 left-11 z-30 w-full cursor-default bg-black/60 backdrop-blur-[2px] sm:left-14 lg:hidden"
        />
      )}

      <aside
        id="file-explorer"
        aria-label="File explorer"
        className={cn(
          'bg-dgray border-lgray flex h-full w-64 max-w-[80vw] shrink-0 flex-col overflow-y-auto overscroll-contain border-r py-2 text-white',
          'absolute inset-y-0 left-11 z-40 shadow-2xl shadow-black/50 sm:left-14 lg:static lg:left-0 lg:z-auto lg:w-56 lg:max-w-none lg:shadow-none xl:w-72',
          fileExpIsOpen ? 'flex' : 'hidden',
        )}
      >
        <div className="flex shrink-0 items-center justify-between gap-2 px-3 pb-2">
          <p className="truncate text-xs font-medium tracking-wide text-white/50 uppercase select-none">
            Collection
          </p>
          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              aria-label="New request"
              className="flex size-6 items-center justify-center rounded-md text-white/60 transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-1 focus-visible:ring-blue-400 focus-visible:outline-none"
              onClick={() => addNode(null, false)}
            >
              <HugeiconsIcon icon={AddCircleIcon} size={15} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="New folder"
              className="flex size-6 items-center justify-center rounded-md text-white/60 transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-1 focus-visible:ring-blue-400 focus-visible:outline-none"
              onClick={() => addNode(null, true)}
            >
              <HugeiconsIcon icon={FolderPlusIcon} size={15} aria-hidden />
            </button>
          </div>
        </div>

        <div
          id="file-tree"
          role="tree"
          aria-label="Requests"
          className="flex min-w-0 flex-col gap-0.5 px-1.5"
        >
          {nodes.length === 0 ? (
            <p className="px-2 py-1 text-sm leading-relaxed text-white/40">
              Nothing here yet. Add a request to get started.
            </p>
          ) : (
            nodes.map((node) => <Node key={node.id} node={node} depth={0} />)
          )}
        </div>
      </aside>
    </>
  )
}

export default FileExp
