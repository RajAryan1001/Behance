import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { ArrowLeft, Send, Search, MessageCircle, Trash2, PenSquare } from 'lucide-react'
import Avatar from '../components/common/Avatar'
import EmptyState from '../components/common/EmptyState'
import Modal from '../components/common/Modal'
import { deleteConversation, fetchMessages, markConversationRead, selectConversations, sendMessage } from '../features/messages/messagesSlice'
import { sendTyping } from '../app/realtime'
import { selectAllUsers } from '../features/users/usersSlice'
import { ME_ID } from '../features/auth/authSlice'
import { openModal, pushToast } from '../features/ui/uiSlice'
import { timeAgo } from '../utils/format'

function NewChatModal({ onClose }) {
  const users = useAppSelector(selectAllUsers).filter((u) => u.id !== ME_ID)
  const dispatch = useAppDispatch()
  const [q, setQ] = useState('')
  const list = users.filter((u) => u.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <Modal title="New message" onClose={onClose}>
      <input className="input mb-3" autoFocus placeholder="Search creators…" value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="-mx-2 max-h-80 overflow-auto">
        {list.map((u) => (
          <li key={u.id}>
            <button className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800"
              onClick={() => { onClose(); dispatch(openModal({ type: 'message', props: { userId: u.id } })) }}>
              <Avatar user={u} size="sm" link={false} /> <span className="font-semibold">{u.name}</span> <span className="ml-auto text-xs text-ink-mute">{u.location}</span>
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  )
}

export default function Messages() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const conversations = useAppSelector(selectConversations)
  const users = useAppSelector(selectAllUsers)
  const typing = useAppSelector((s) => s.messages.typing)
  const [filter, setFilter] = useState('')
  const [text, setText] = useState('')
  const [newOpen, setNewOpen] = useState(false)
  const endRef = useRef(null)
  const userOf = (c) => users.find((u) => u.id === c.participantId)
  const active = conversations.find((c) => c.id === id)
  const other = active && userOf(active)

  const filtered = useMemo(
    () => conversations.filter((c) => (userOf(c)?.name || '').toLowerCase().includes(filter.toLowerCase())),
    [conversations, filter, users], // eslint-disable-line react-hooks/exhaustive-deps
  )

  // Load the full thread the first time it is opened (the inbox only has the last message)
  useEffect(() => {
    if (active && !active.loaded) dispatch(fetchMessages(active.id))
  }, [active?.id, active?.loaded, dispatch]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (active?.unread) dispatch(markConversationRead(active.id))
  }, [active, dispatch])

  // Typing indicator for the other person (debounced "stopped typing")
  const typingTimer = useRef(null)
  const onType = (value) => {
    setText(value)
    if (!active) return
    if (!typingTimer.current) sendTyping(active.id, active.participantId, true)
    clearTimeout(typingTimer.current)
    typingTimer.current = setTimeout(() => {
      sendTyping(active.id, active.participantId, false)
      typingTimer.current = null
    }, 1500)
  }

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [active?.messages.length, typing[id]]) // eslint-disable-line react-hooks/exhaustive-deps

  const send = (e) => {
    e.preventDefault()
    if (!text.trim() || !active) return
    const body = text.trim()
    setText('')
    clearTimeout(typingTimer.current)
    typingTimer.current = null
    sendTyping(active.id, active.participantId, false)
    dispatch(sendMessage({ conversationId: active.id, text: body }))
      .unwrap()
      .catch(() => setText(body)) // keep the draft if sending failed (error toast is automatic)
  }

  return (
    <div className="container-x py-6">
      <div className="mb-4 flex items-center gap-2">
        <h1 className="font-display text-2xl font-extrabold">Messages</h1>
      </div>
      <div className="card grid h-[calc(100vh-11rem)] min-h-[480px] overflow-hidden md:grid-cols-[320px_1fr]">
        <aside className={`flex min-h-0 flex-col border-r border-line dark:border-neutral-800 ${id ? 'hidden md:flex' : 'flex'}`}>
          <div className="flex items-center gap-2 border-b border-line p-3 dark:border-neutral-800">
            <div className="flex h-9 flex-1 items-center gap-2 rounded-full bg-neutral-100 px-3 dark:bg-neutral-800">
              <Search size={15} className="text-ink-mute" />
              <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Search inbox" className="flex-1 bg-transparent text-sm outline-none" />
            </div>
            <button className="icon-btn" onClick={() => setNewOpen(true)} aria-label="New message"><PenSquare size={18} /></button>
          </div>
          <ul className="flex-1 overflow-y-auto">
            {filtered.length === 0 && <li className="p-6 text-center text-sm text-ink-soft">No conversations</li>}
            {filtered.map((c) => {
              const u = userOf(c)
              const last = c.messages[c.messages.length - 1]
              return (
                <li key={c.id}>
                  <Link to={`/messages/${c.id}`} className={`flex items-center gap-3 px-4 py-3 hover:bg-neutral-50 dark:hover:bg-neutral-800 ${c.id === id ? 'bg-brand-soft dark:bg-blue-500/10' : ''}`}>
                    <Avatar user={u} link={false} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`truncate text-sm ${c.unread ? 'font-bold' : 'font-semibold'}`}>{u?.name}</span>
                        {last && <span className="shrink-0 text-[11px] text-ink-mute">{timeAgo(last.at)}</span>}
                      </div>
                      <div className="flex items-center gap-2">
                        <p className={`truncate text-xs ${c.unread ? 'text-ink dark:text-white' : 'text-ink-soft'}`}>{typing[c.id] ? 'typing…' : last ? `${last.from === ME_ID ? 'You: ' : ''}${last.text}` : 'No messages yet'}</p>
                        {c.unread > 0 && <span className="ml-auto h-5 min-w-5 rounded-full bg-brand px-1.5 text-center text-[11px] font-bold leading-5 text-white">{c.unread}</span>}
                      </div>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </aside>

        <section className={`min-h-0 flex-col ${id ? 'flex' : 'hidden md:flex'}`}>
          {!active ? (
            <EmptyState icon={MessageCircle} title={id ? 'Conversation not found' : 'Select a conversation'} text="Or start a new one with any creator." action={<button className="btn-primary" onClick={() => setNewOpen(true)}>New message</button>} />
          ) : (
            <>
              <header className="flex items-center gap-3 border-b border-line px-4 py-3 dark:border-neutral-800">
                <button className="icon-btn md:hidden" onClick={() => navigate('/messages')} aria-label="Back"><ArrowLeft size={18} /></button>
                <Avatar user={other} />
                <div className="min-w-0 flex-1">
                  <Link to={`/profile/${other?.username}`} className="font-semibold hover:underline">{other?.name}</Link>
                  <div className="text-xs text-ink-soft">{typing[active.id] ? 'typing…' : other?.location}</div>
                </div>
                <button className="icon-btn" aria-label="Delete conversation" onClick={() => dispatch(deleteConversation(active.id)).unwrap().then(() => { dispatch(pushToast({ message: 'Conversation deleted' })); navigate('/messages') }).catch(() => {})}><Trash2 size={17} /></button>
              </header>
              <div className="flex-1 space-y-3 overflow-y-auto bg-neutral-50 p-4 dark:bg-neutral-950">
                {active.messages.map((m) => {
                  const mine = m.from === ME_ID
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${mine ? 'rounded-br-sm bg-brand text-white' : 'rounded-bl-sm bg-white shadow-sm dark:bg-neutral-800'}`}>
                        <p className="whitespace-pre-line">{m.text}</p>
                        <p className={`mt-1 text-[10px] ${mine ? 'text-blue-100' : 'text-ink-mute'}`}>{timeAgo(m.at)}</p>
                      </div>
                    </div>
                  )
                })}
                {typing[active.id] && (
                  <div className="flex"><div className="rounded-2xl bg-white px-4 py-3 shadow-sm dark:bg-neutral-800"><span className="inline-flex gap-1"><span className="h-2 w-2 animate-bounce rounded-full bg-ink-mute" /><span className="h-2 w-2 animate-bounce rounded-full bg-ink-mute [animation-delay:.15s]" /><span className="h-2 w-2 animate-bounce rounded-full bg-ink-mute [animation-delay:.3s]" /></span></div></div>
                )}
                <div ref={endRef} />
              </div>
              <form onSubmit={send} className="flex items-center gap-2 border-t border-line p-3 dark:border-neutral-800">
                <input value={text} onChange={(e) => onType(e.target.value)} className="input h-11 flex-1 rounded-full" placeholder={`Message ${other?.name.split(' ')[0]}…`} aria-label="Message" />
                <button className="btn-primary h-11 w-11 p-0" disabled={!text.trim()} aria-label="Send"><Send size={17} /></button>
              </form>
            </>
          )}
        </section>
      </div>
      {newOpen && <NewChatModal onClose={() => setNewOpen(false)} />}
    </div>
  )
}
