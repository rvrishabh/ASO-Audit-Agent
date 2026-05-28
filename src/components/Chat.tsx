import * as React from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, isToolUIPart, type UIMessage } from 'ai'
import { AppPreviewCard } from './AppPreviewCard'
import { AuditProgress } from './AuditProgress'
import { AuditReportView } from './AuditReportView'
import type { AsoAuditReport, AuditProgress as ProgressItem, ListingPreview } from '../types/audit'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function extractPreview(part: UIMessage['parts'][number]): ListingPreview | null {
  if (!isToolUIPart(part)) return null
  if (part.state !== 'output-available') return null
  const output = part.output
  if (!isRecord(output)) return null
  if (isRecord(output.preview)) return output.preview as ListingPreview
  return null
}

function extractReport(part: UIMessage['parts'][number]): AsoAuditReport | null {
  if (!isToolUIPart(part)) return null
  if (part.state !== 'output-available') return null
  const output = part.output
  if (!isRecord(output)) return null
  if (isRecord(output.report)) return output.report as AsoAuditReport
  return null
}

function extractProgressParts(parts: unknown[]): ProgressItem[] {
  const items: ProgressItem[] = []
  for (const part of parts) {
    if (!isRecord(part)) continue
    const type = String(part.type ?? '')
    if (type !== 'data-audit-progress' && !type.includes('audit-progress')) continue
    const data = part.data ?? part
    if (isRecord(data) && typeof data.message === 'string') {
      items.push({
        step: String(data.step ?? 'working'),
        message: data.message,
      })
    }
  }
  return items
}

function MessageParts({ message, onConfirm, onReject, disabled }: {
  message: UIMessage
  onConfirm: () => void
  onReject: () => void
  disabled?: boolean
}) {
  const parts = message.parts ?? []

  return (
    <>
      {parts.map((part, i) => {
        if (part.type === 'text' && part.text) {
          return (
            <p key={i} className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
              {part.text}
            </p>
          )
        }

        const preview = extractPreview(part)
        if (preview) {
          return (
            <AppPreviewCard
              key={i}
              preview={preview}
              onConfirm={onConfirm}
              onReject={onReject}
              disabled={disabled}
            />
          )
        }

        const report = extractReport(part)
        if (report) {
          return <AuditReportView key={i} report={report} />
        }

        if (isRecord(part) && String(part.type).startsWith('tool-')) {
          const state = 'state' in part ? String(part.state ?? '') : ''
          if (state === 'input-available' || state === 'input-streaming') {
            const toolName = String(part.type).replace('tool-', '')
            return (
              <p key={i} className="text-xs text-slate-500">
                Running {toolName.replace(/-/g, ' ')}…
              </p>
            )
          }
        }

        return null
      })}
    </>
  )
}

export function Chat() {
  const [input, setInput] = React.useState('')
  const scrollRef = React.useRef<HTMLDivElement>(null)

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: 'http://localhost:4111/chat/aso-chat-agent',
    }),
  })

  const busy = status !== 'ready'

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, status])

  const submit = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || busy) return
    sendMessage({ text: trimmed })
    setInput('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    submit(input)
  }

  const allProgress = React.useMemo(() => {
    const items: ProgressItem[] = []
    for (const msg of messages) {
      if (msg.role !== 'assistant') continue
      items.push(...extractProgressParts(msg.parts ?? []))
    }
    return items
  }, [messages])

  const showProgress = busy && allProgress.length > 0

  return (
    <div className="mx-auto flex h-screen max-w-3xl flex-col px-4 py-6">
      <header className="mb-4 shrink-0">
        <h1 className="text-xl font-bold text-slate-900">ASO Audit Agent</h1>
        <p className="text-sm text-slate-500">
          Paste an App Store URL to preview the listing, confirm, and get a scored audit.
        </p>
      </header>

      <div
        ref={scrollRef}
        className="min-h-0 flex-1 space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50/80 p-4"
      >
        {messages.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            <p className="mb-2">Try an App Store link, for example:</p>
            <code className="break-all text-xs text-indigo-700">
              https://apps.apple.com/us/app/spotify-music-and-podcasts/id324684580
            </code>
          </div>
        )}

        {messages.map(message => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[92%] rounded-2xl px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white shadow-sm ring-1 ring-slate-100'
              }`}
            >
              {message.role === 'user' ? (
                <p className="text-sm">
                  {(message.parts?.find(p => p.type === 'text') as { text?: string } | undefined)
                    ?.text ?? ''}
                </p>
              ) : (
                <MessageParts
                  message={message}
                  disabled={busy}
                  onConfirm={() => submit('Yes, audit this app')}
                  onReject={() => submit('No, that is the wrong app')}
                />
              )}
            </div>
          </div>
        ))}

        {showProgress && <AuditProgress items={allProgress} />}

        {busy && !showProgress && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-500" />
            Thinking…
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 shrink-0">
        <div className="flex gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/30">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Paste an App Store URL…"
            rows={2}
            disabled={busy}
            className="min-h-[44px] flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none disabled:opacity-50"
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSubmit(e)
              }
            }}
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="self-end rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  )
}
