import { useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { Check, Lock, Plus } from 'lucide-react'
import Modal from '../common/Modal'
import Img from '../common/Img'
import { createMoodboard, selectMyMoodboards, toggleProjectInMoodboard } from '../../features/moodboards/moodboardsSlice'
import { pushToast } from '../../features/ui/uiSlice'

export default function SaveToMoodboardModal({ projectId, onClose }) {
  const dispatch = useAppDispatch()
  const boards = useAppSelector(selectMyMoodboards)
  const projects = useAppSelector((s) => s.projects.items)
  const [name, setName] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const [creating, setCreating] = useState(boards.length === 0)

  const coverOf = (b) => projects.find((p) => p.id === b.projectIds[0])?.cover

  const create = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    dispatch(createMoodboard({ name: name.trim(), isPrivate, projectId }))
    dispatch(pushToast({ message: `Saved to “${name.trim()}”` }))
    setName('')
    setCreating(false)
  }

  return (
    <Modal title="Save to Moodboard" onClose={onClose}>
      <div className="max-h-72 space-y-1 overflow-auto -mx-2">
        {boards.map((b) => {
          const saved = b.projectIds.includes(projectId)
          return (
            <button
              key={b.id}
              onClick={() => {
                dispatch(toggleProjectInMoodboard({ boardId: b.id, projectId }))
                dispatch(pushToast({ message: saved ? `Removed from “${b.name}”` : `Saved to “${b.name}”` }))
              }}
              className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <Img src={coverOf(b)} seed={b.id} className="h-12 w-12 rounded-md object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 font-semibold truncate">
                  {b.name} {b.isPrivate && <Lock size={12} className="text-ink-mute" />}
                </div>
                <div className="text-xs text-ink-soft">{b.projectIds.length} items</div>
              </div>
              <span className={`flex h-7 w-7 items-center justify-center rounded-full ${saved ? 'bg-brand text-white' : 'border border-neutral-300'}`}>
                {saved && <Check size={16} />}
              </span>
            </button>
          )
        })}
      </div>
      {creating ? (
        <form onSubmit={create} className="mt-4 space-y-3 border-t border-line pt-4 dark:border-neutral-800">
          <label className="label" htmlFor="mbname">New moodboard name</label>
          <input id="mbname" autoFocus className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Packaging inspiration" maxLength={60} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} /> Make private
          </label>
          <div className="flex justify-end gap-2">
            {boards.length > 0 && <button type="button" className="btn-ghost" onClick={() => setCreating(false)}>Cancel</button>}
            <button className="btn-primary" disabled={!name.trim()}>Create & Save</button>
          </div>
        </form>
      ) : (
        <button onClick={() => setCreating(true)} className="btn-outline mt-4 w-full">
          <Plus size={16} /> Create new moodboard
        </button>
      )}
      <div className="mt-4 flex justify-end">
        <button className="btn-dark" onClick={onClose}>Done</button>
      </div>
    </Modal>
  )
}
