import { useAppDispatch } from '../../app/hooks'
import { useNavigate } from 'react-router-dom'
import Modal from '../common/Modal'
import { pushToast } from '../../features/ui/uiSlice'

// confirmActions: plain Redux action objects dispatched on confirm.
export default function ConfirmModal({ title, message, confirmLabel = 'Delete', confirmActions = [], danger = true, redirect, toast, onClose }) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  return (
    <Modal
      title={title}
      size="sm"
      onClose={onClose}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className={danger ? 'btn-danger' : 'btn-primary'}
            onClick={() => {
              if (redirect) navigate(redirect)
              confirmActions.forEach((a) => dispatch(a))
              if (toast) dispatch(pushToast({ message: toast }))
              onClose()
            }}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm text-ink-soft dark:text-neutral-400">{message}</p>
    </Modal>
  )
}
