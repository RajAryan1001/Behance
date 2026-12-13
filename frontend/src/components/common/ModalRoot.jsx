import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { closeModal } from '../../features/ui/uiSlice'
import SaveToMoodboardModal from '../modals/SaveToMoodboardModal'
import ShareModal from '../modals/ShareModal'
import HireModal from '../modals/HireModal'
import MessageModal from '../modals/MessageModal'
import ConfirmModal from '../modals/ConfirmModal'
import MoodboardFormModal from '../modals/MoodboardFormModal'
import ApplyModal from '../modals/ApplyModal'
import BidModal from '../modals/BidModal'
import FollowListModal from '../modals/FollowListModal'
import CookiesModal from '../modals/CookiesModal'

const REGISTRY = {
  saveToMoodboard: SaveToMoodboardModal,
  share: ShareModal,
  hire: HireModal,
  message: MessageModal,
  confirm: ConfirmModal,
  moodboardForm: MoodboardFormModal,
  apply: ApplyModal,
  bid: BidModal,
  followList: FollowListModal,
  cookies: CookiesModal,
}

// Single place where global modals (opened through uiSlice) are rendered.
export default function ModalRoot() {
  const modal = useAppSelector((s) => s.ui.modal)
  const dispatch = useAppDispatch()
  if (!modal) return null
  const Cmp = REGISTRY[modal.type]
  if (!Cmp) return null
  return <Cmp {...(modal.props || {})} onClose={() => dispatch(closeModal())} />
}
