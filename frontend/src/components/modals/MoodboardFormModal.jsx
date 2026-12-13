import { useForm } from 'react-hook-form'
import { useAppDispatch } from '../../app/hooks'
import Modal from '../common/Modal'
import { createMoodboard, renameMoodboard, setMoodboardPrivacy } from '../../features/moodboards/moodboardsSlice'
import { pushToast } from '../../features/ui/uiSlice'

export default function MoodboardFormModal({ board, onClose }) {
  const dispatch = useAppDispatch()
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: board?.name || '', description: board?.description || '', isPrivate: board?.isPrivate || false },
  })
  const submit = (v) => {
    if (board) {
      dispatch(renameMoodboard({ id: board.id, name: v.name.trim(), description: v.description }))
      dispatch(setMoodboardPrivacy({ id: board.id, isPrivate: v.isPrivate }))
      dispatch(pushToast({ message: 'Moodboard updated' }))
    } else {
      dispatch(createMoodboard({ name: v.name.trim(), description: v.description, isPrivate: v.isPrivate }))
      dispatch(pushToast({ message: 'Moodboard created' }))
    }
    onClose()
  }
  return (
    <Modal title={board ? 'Edit Moodboard' : 'Create Moodboard'} onClose={onClose}>
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <div>
          <label className="label" htmlFor="mb-name">Name</label>
          <input id="mb-name" className="input" autoFocus {...register('name', { required: 'Name is required', validate: (v) => v.trim().length > 0 || 'Name is required' })} />
          {errors.name && <p className="field-error">{errors.name.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="mb-desc">Description</label>
          <textarea id="mb-desc" className="textarea" rows={3} {...register('description')} />
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" {...register('isPrivate')} /> Private — only you can see this moodboard
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary">{board ? 'Save' : 'Create'}</button>
        </div>
      </form>
    </Modal>
  )
}
