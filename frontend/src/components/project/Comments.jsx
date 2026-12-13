import { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import Avatar from '../common/Avatar'
import { addComment, deleteComment, fetchComments } from '../../features/social/socialSlice'
import { selectAllUsers } from '../../features/users/usersSlice'
import { selectCurrentUser, ME_ID } from '../../features/auth/authSlice'
import { pushToast } from '../../features/ui/uiSlice'
import { timeAgo } from '../../utils/format'

export default function Comments({ projectId }) {
  const dispatch = useAppDispatch()
  const me = useAppSelector(selectCurrentUser)
  const users = useAppSelector(selectAllUsers)
  const allComments = useAppSelector((s) => s.social.comments)
  const comments = allComments.filter((c) => c.projectId === projectId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  const [text, setText] = useState('')
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? comments : comments.slice(0, 5)
  const [posting, setPosting] = useState(false)

  useEffect(() => {
    dispatch(fetchComments(projectId))
  }, [projectId, dispatch])

  const post = async (e) => {
    e.preventDefault()
    if (!text.trim() || posting) return
    setPosting(true)
    try {
      await dispatch(addComment({ projectId, text: text.trim() })).unwrap()
      dispatch(pushToast({ message: 'Comment posted' }))
      setText('')
    } catch {
      // error toast comes from the API listener
    } finally {
      setPosting(false)
    }
  }

  return (
    <section className="card p-5 sm:p-6">
      <h3 className="mb-4 text-lg font-bold">Comments <span className="text-ink-mute">({comments.length})</span></h3>
      {me ? (
        <form onSubmit={post} className="mb-6 flex gap-3">
          <Avatar user={me} link={false} />
          <div className="flex-1">
            <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} rows={3} className="textarea min-h-[80px]" placeholder="What are your thoughts on this project?" aria-label="Write a comment" />
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-ink-mute">{text.length}/1000</span>
              <button className="btn-primary btn-sm" disabled={!text.trim() || posting}>{posting ? 'Posting…' : 'Post a Comment'}</button>
            </div>
          </div>
        </form>
      ) : (
        <div className="mb-6 rounded-lg bg-neutral-50 p-4 text-sm dark:bg-neutral-800">
          <Link to="/login" className="font-semibold text-brand hover:underline">Sign in</Link> or <Link to="/register" className="font-semibold text-brand hover:underline">sign up</Link> to join the conversation.
        </div>
      )}
      {comments.length === 0 && <p className="text-sm text-ink-soft">Be the first to comment on this project.</p>}
      <ul className="space-y-5">
        {visible.map((c) => {
          const u = users.find((x) => x.id === c.userId)
          return (
            <li key={c.id} className="group flex gap-3">
              <Avatar user={u} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-sm">
                  <Link to={`/profile/${u?.username}`} className="font-semibold hover:underline">{u?.name || 'Unknown'}</Link>
                  <span className="text-xs text-ink-mute">{timeAgo(c.createdAt)}</span>
                  {c.userId === ME_ID && (
                    <button onClick={() => { dispatch(deleteComment(c.id)); dispatch(pushToast({ message: 'Comment deleted' })) }} className="ml-auto text-ink-mute opacity-0 hover:text-red-600 group-hover:opacity-100" aria-label="Delete comment"><Trash2 size={14} /></button>
                  )}
                </div>
                <p className="mt-0.5 whitespace-pre-line text-sm text-ink-soft dark:text-neutral-300">{c.text}</p>
              </div>
            </li>
          )
        })}
      </ul>
      {comments.length > 5 && (
        <button className="btn-outline btn-sm mt-5" onClick={() => setShowAll((v) => !v)}>{showAll ? 'Show fewer' : `Show all ${comments.length} comments`}</button>
      )}
    </section>
  )
}
