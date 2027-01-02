import { useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import type { IconSvgElement } from '@hugeicons/react'
import {
  AlertCircleIcon,
  BracesIcon,
  Cancel01Icon,
  CheckmarkCircle01Icon,
  File01Icon,
  TextIcon,
} from '@hugeicons/core-free-icons'
import { cn } from '@/utils/cn'
import Dropdown from '@/components/Dropdown'
import { freshBody, useDraft, useDraftActions } from '@/context/requestStore'
import { bodyModeArr } from '@/types/request.type'
import type { BodyMode } from '@/types/request.type'

const modeIcon: Record<BodyMode, IconSvgElement> = {
  None: Cancel01Icon,
  Text: TextIcon,
  JSON: BracesIcon,
  File: File01Icon,
}

const textareaStyles =
  'h-full w-full min-w-0 resize-none scrollbar-none rounded-md border border-white/5 bg-white/[0.02] p-3 font-mono text-base leading-relaxed transition-colors placeholder:text-white/30 focus:border-white/10 focus:bg-white/[0.03] focus:ring-1 focus:ring-blue-400 focus:outline-none sm:text-sm'

const formatBytes = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const unit = 1024
  const i = Math.floor(Math.log(bytes) / Math.log(unit))
  return `${(bytes / unit ** i).toFixed(i === 0 ? 0 : 1)} ${['B', 'KB', 'MB', 'GB'][i]}`
}

type Edit = { value: string; start: number; end: number }

// Only JSON-legal characters get auto-paired. Parentheses and single quotes
// would produce a document JSON.parse always rejects.
const pairs: Record<string, string> = {
  '{': '}',
  '[': ']',
  '"': '"',
}

const closers = new Set(['}', ']', '"'])

const jsonKeyEdit = (
  key: string,
  value: string,
  start: number,
  end: number,
): Edit | null => {
  const hasSelection = start !== end

  if (key === 'Tab') {
    return {
      value: value.slice(0, start) + '  ' + value.slice(end),
      start: start + 2,
      end: start + 2,
    }
  }

  if (key === 'Enter') {
    const lineStart = value.lastIndexOf('\n', start - 1) + 1
    const indent = (/^[ \t]*/.exec(value.slice(lineStart, start)) ?? [''])[0]
    const line = value.slice(lineStart, start).trimEnd()
    const added = indent
    let skip = end
    while (skip < value.length && (value[skip] === ' ' || value[skip] === '\t'))
      skip++

    if (/[{[(]$/.test(line)) {
      const inner = added + '  '
      return {
        value:
          value.slice(0, start) +
          '\n' +
          inner +
          '\n' +
          added +
          value.slice(skip),
        start: start + 1 + inner.length,
        end: start + 1 + inner.length,
      }
    }

    return {
      value: value.slice(0, start) + '\n' + added + value.slice(skip),
      start: start + 1 + added.length,
      end: start + 1 + added.length,
    }
  }

  if (!hasSelection && closers.has(key) && value.charAt(start) === key) {
    return { value, start: start + 1, end: end + 1 }
  }

  const closing = pairs[key]
  if (!closing) return null

  if (hasSelection) {
    const selected = value.slice(start, end)
    return {
      value:
        value.slice(0, start) + key + selected + closing + value.slice(end),
      start: start + 1,
      end: end + 1,
    }
  }

  if (key === '"' || key === "'") {
    const next = value.charAt(start)
    if (next !== '' && !/[\s[\]{}(),:;]/.test(next)) return null
    if (/[\w$.]/.test(value.charAt(start - 1))) return null
  }

  return {
    value: value.slice(0, start) + key + closing + value.slice(start),
    start: start + 1,
    end: start + 1,
  }
}

const Body = () => {
  const body = useDraft((draft) => draft.body)
  const { setBody } = useDraftActions()
  const [tabMovesFocus, setTabMovesFocus] = useState<boolean>(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const jsonRef = useRef<HTMLTextAreaElement>(null)

  const applyEdit = ({ value, start, end }: Edit) => {
    const el = jsonRef.current
    if (!el) return
    el.value = value
    el.setSelectionRange(start, end)
    if (body.mode === 'JSON') setBody({ ...body, json: value })
  }

  const handleJsonKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      setTabMovesFocus(true)
      return
    }
    if (e.key === 'Tab' && tabMovesFocus) {
      setTabMovesFocus(false)
      return
    }
    // Alt/Meta+Tab moves focus and Ctrl/Cmd+Enter runs shortcuts. Leave both
    // alone instead of turning them into stray spaces and braces.
    if (e.altKey || e.metaKey || e.ctrlKey) return

    const el = e.currentTarget
    const edit = jsonKeyEdit(
      e.key,
      el.value,
      el.selectionStart,
      el.selectionEnd,
    )
    if (!edit) return

    e.preventDefault()
    applyEdit(edit)
  }

  const json = body.mode === 'JSON' ? body.json : ''
  const text = body.mode === 'Text' ? body.text : ''
  const file = body.mode === 'File' ? body.file : null

  const isJsonValid = (() => {
    if (json.trim() === '') return true
    try {
      JSON.parse(json)
      return true
    } catch {
      return false
    }
  })()

  const formatJson = () => {
    if (body.mode !== 'JSON') return
    try {
      setBody({ ...body, json: JSON.stringify(JSON.parse(json), null, 2) })
    } catch {
      return
    }
  }

  return (
    <div className="flex h-full w-full flex-col text-white">
      <div className="min-h-0 flex-1 scrollbar-none overflow-y-auto overscroll-contain p-2 sm:p-3">
        {body.mode === 'None' && (
          <div className="flex h-full w-full items-center justify-center">
            <p className="max-w-xs text-center text-sm text-white/40 select-none">
              This request does not send a body
            </p>
          </div>
        )}

        {body.mode === 'Text' && (
          <div className="h-full w-full">
            <textarea
              value={text}
              aria-label="Text body"
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setBody({ ...body, text: e.target.value })
              }
              placeholder="Enter your text body"
              spellCheck={false}
              className={cn(textareaStyles, 'text-white/90')}
            />
          </div>
        )}

        {body.mode === 'JSON' && (
          <div className="h-full w-full">
            <textarea
              ref={jsonRef}
              value={json}
              aria-label="JSON body"
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setBody({ ...body, json: e.target.value })
              }
              onKeyDown={handleJsonKeyDown}
              onBlur={() => setTabMovesFocus(false)}
              placeholder='{\n  "key": "value"\n}'
              spellCheck={false}
              className={cn(textareaStyles, 'text-emerald-400')}
            />
          </div>
        )}

        {body.mode === 'File' && (
          <div className="flex h-full w-full flex-col">
            <input
              ref={fileInputRef}
              type="file"
              aria-label="Body file"
              className="hidden"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setBody({ ...body, file: e.target.files?.[0] ?? null })
              }
            />

            {file === null ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-white/10 bg-white/[0.02] text-white/45 transition-colors hover:border-white/20 hover:bg-white/[0.04] hover:text-white/75 focus-visible:ring-1 focus-visible:ring-blue-400 focus-visible:outline-none"
              >
                <HugeiconsIcon icon={File01Icon} size={24} aria-hidden />
                <span className="text-sm">Select a file to send</span>
              </button>
            ) : (
              <div className="group flex w-full items-center justify-between gap-2 self-start rounded-md border border-white/10 bg-white/[0.03] px-3 py-2.5 transition-colors hover:bg-white/[0.05]">
                <div className="flex min-w-0 items-center gap-2.5">
                  <HugeiconsIcon
                    icon={File01Icon}
                    size={16}
                    className="shrink-0 text-blue-400"
                    aria-hidden
                  />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-mono text-sm text-white/90">
                      {file.name}
                    </span>
                    <span className="font-mono text-[11px] text-white/40">
                      {formatBytes(file.size)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => {
                    setBody({ ...body, file: null })
                    if (fileInputRef.current) fileInputRef.current.value = ''
                  }}
                  className="flex size-6 shrink-0 items-center justify-center rounded-md text-white/40 transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-1 focus-visible:ring-blue-400 focus-visible:outline-none"
                >
                  <HugeiconsIcon icon={Cancel01Icon} size={14} aria-hidden />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-white/5 px-2.5 py-2">
        <div className="flex items-center gap-2">
          <Dropdown
            label="Body mode"
            value={body.mode}
            options={bodyModeArr.map((item) => ({
              value: item,
              label: item,
              icon: modeIcon[item],
            }))}
            onSelect={(item) => setBody(freshBody(item))}
            icon={modeIcon[body.mode]}
          />

          {tabMovesFocus && (
            <span role="status" className="font-mono text-[11px] text-blue-400">
              Tab moves focus
            </span>
          )}
        </div>

        {body.mode === 'JSON' && (
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="status"
              aria-live="polite"
              className={cn(
                'flex items-center gap-1 text-xs',
                isJsonValid ? 'text-green-400' : 'text-red-400',
              )}
            >
              <HugeiconsIcon
                icon={isJsonValid ? CheckmarkCircle01Icon : AlertCircleIcon}
                size={13}
                aria-hidden
              />
              <span className="font-mono">
                {json.trim() === ''
                  ? 'Empty'
                  : isJsonValid
                    ? 'Valid JSON'
                    : 'Invalid JSON'}
              </span>
            </div>

            <button
              type="button"
              onClick={formatJson}
              disabled={!isJsonValid || json.trim() === ''}
              className="flex h-7 w-fit items-center gap-1 rounded-md px-2 text-xs text-white/60 transition-colors hover:bg-white/[0.07] hover:text-white focus-visible:ring-1 focus-visible:ring-blue-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:text-white/25 disabled:hover:bg-transparent disabled:hover:text-white/25"
            >
              <HugeiconsIcon icon={BracesIcon} size={13} aria-hidden />
              <span>Format</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Body
