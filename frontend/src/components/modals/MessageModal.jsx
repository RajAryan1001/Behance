import { useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { useNavigate } from 'react-router-dom'
import Modal from '../common/Modal'
import Avatar from '../common/Avatar'
import { selectUserById } from '../../features/users/usersSlice'
import { startConversation } from '../../features/messages/messagesSlice'
import { pushToast } from '../../features/ui/uiSlice'

export default function MessageModal({ userId, onClose }) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const user = useAppSelector(selectUserById(userId))
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  if (!user) return null
  const send = async (e) => {
    e.preventDefault()
    if (!text.trim() || sending) return
    setSending(true)
    try {
      const conv = await dispatch(startConversation({ participantId: userId, text: text.trim() })).unwrap()
      dispatch(pushToast({ message: `Message sent to ${user.name}` }))
      onClose()
      navigate(`/messages/${conv.id}`)
    } catch {
      setSending(false) // error toast comes from the API listener
    }
  }
  return (
    <Modal title="New message" onClose={onClose}>
      <div className="mb-4 flex items-center gap-3">
        <Avatar user={user} link={false} />
        <div>
          <div className="font-semibold">{user.name}</div>
          <div className="text-xs text-ink-soft">{user.location}</div>
        </div>
      </div>
      <form onSubmit={send}>
        <textarea autoFocus className="textarea" rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder={`Write a message to ${user.name.split(' ')[0]}…`} />
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={!text.trim() || sending}>{sending ? 'Sending…' : 'Send'}</button>
        </div>
      </form>
    </Modal>
  )
}
