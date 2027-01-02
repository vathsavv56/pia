import {
  useActiveDraft,
  useDraft,
  useDraftActions,
} from '@/context/requestStore'
import { useResponseStore } from '@/context/responseStore'
import { useCollectionStore } from '@/context/collectionStore'
import { httpMethodArr } from '@/types/request.type'
import type { HttpMethod } from '@/types/request.type'
import { cn } from '@/utils/cn'
import Dropdown from '@/components/Dropdown'
import { useState } from 'react'

/** One colour per verb, so the method reads at a glance. */
const methodColor = (method: HttpMethod) => {
  switch (method) {
    case 'GET':
      return 'text-green-400'
    case 'POST':
      return 'text-blue-400'
    case 'PUT':
      return 'text-yellow-400'
    case 'PATCH':
      return 'text-purple-400'
    case 'DELETE':
      return 'text-red-400'
    case 'HEAD':
      return 'text-cyan-400'
    case 'OPTIONS':
      return 'text-orange-400'
    default:
      return 'text-white/50'
  }
}

/** True for localhost / LAN URLs that browsers usually block via CORS. */
const isLocalUrl = (value: string): boolean => {
  try {
    const host = new URL(value.trim()).hostname.toLowerCase().replace(/\.$/, '')
    if (host === 'localhost' || host.endsWith('.localhost')) return true
    if (host === '0.0.0.0' || host === '::1' || host === '[::1]') return true
    if (host.endsWith('.local')) return true
    if (/^127\./.test(host)) return true
    if (/^10\./.test(host)) return true
    if (/^192\.168\./.test(host)) return true
    const m172 = host.match(/^172\.(\d+)\./)
    if (m172 && Number(m172[1]) >= 16 && Number(m172[1]) <= 31) return true
    return false
  } catch {
    return false
  }
}

const UrlBar = () => {
  const activeId = useCollectionStore((s) => s.activeId)
  const method = useDraft((draft) => draft.method)
  const url = useDraft((draft) => draft.url)
  const draft = useActiveDraft()
  const { setMethod, setUrl } = useDraftActions()
  const send = useResponseStore((s) => s.send)
  const cancel = useResponseStore((s) => s.cancel)
  const isLoading = useResponseStore((s) => s.isLoading)

  const [isHovered, setIsHovered] = useState<boolean>(false)

  // Every draft edit is a no-op without an open request, so rather than
  // pretending to be editable, say so.
  const isEditable = activeId !== null
  const showLocalWarning = isEditable && isLocalUrl(url)
  const canSend = isEditable && !showLocalWarning

  const handleSend = () => {
    if (!canSend) return
    void send(draft)
  }

  return (
    <>
      <div className="bg-lgray mx-2 flex h-14 w-[calc(100%-1rem)] min-w-0 items-center gap-1 rounded-md border border-white/5 px-1.5 transition-colors focus-within:border-white/10 sm:h-15 sm:gap-1.5 sm:px-2">
        <Dropdown
          label="HTTP method"
          value={method}
          disabled={!isEditable}
          placement="bottom"
          options={httpMethodArr.map((m) => ({
            value: m,
            label: m,
            className: methodColor(m),
          }))}
          onSelect={setMethod}
          triggerClassName={cn('font-mono', methodColor(method))}
          menuClassName="font-mono"
          optionClassName="block"
          renderOption={(option) => option.label}
        />

        <div id="input" className="mx-1 h-6 w-full min-w-0 flex-1 sm:mx-2">
          <input
            type="text"
            aria-label="Request URL"
            spellCheck={false}
            readOnly={!isEditable}
            aria-readonly={!isEditable}
            title={
              isEditable
                ? undefined
                : 'Open or create a request in the sidebar to edit this.'
            }
            className="h-full w-full min-w-0 bg-transparent text-base text-blue-400 placeholder:text-white/35 read-only:cursor-not-allowed read-only:text-white/35 hover:cursor-text focus:outline-none sm:text-sm"
            value={url}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setUrl(e.target.value)
            }
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) handleSend()
            }}
            placeholder={
              isHovered ? 'Enter a URL' : 'Hey Thanks For Using Pia ❤️'
            }
            onMouseOver={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          />
        </div>

        {isLoading ? (
          <button
            id="cancel"
            type="button"
            aria-label="Cancel request"
            className="flex h-8 shrink-0 items-center justify-center rounded-md bg-red-500 px-3 text-sm font-medium text-white transition-colors hover:bg-red-400 focus-visible:ring-2 focus-visible:ring-red-300/60 focus-visible:outline-none active:bg-red-600 sm:px-4"
            onClick={cancel}
          >
            Cancel
          </button>
        ) : (
          <button
            id="send"
            type="button"
            disabled={!canSend}
            title={
              showLocalWarning ? 'Local URLs are not supported' : undefined
            }
            className={cn(
              'flex h-8 shrink-0 items-center justify-center rounded-md px-3 text-sm font-medium text-white transition-colors focus-visible:ring-2 focus-visible:ring-blue-300/60 focus-visible:outline-none sm:px-4',
              canSend
                ? 'cursor-pointer bg-blue-500 hover:bg-blue-400 active:bg-blue-600'
                : 'cursor-not-allowed bg-white/10 text-white/35',
            )}
            onClick={handleSend}
          >
            Send
          </button>
        )}
      </div>
      {showLocalWarning && (
        <p
          role="note"
          className="mx-2 rounded-md border border-red-500/25 bg-red-500/10 px-3 py-1.5 font-mono text-xs text-red-300"
        >
          Local URLS are not supported
        </p>
      )}
    </>
  )
}

export default UrlBar
