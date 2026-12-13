import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { shallowEqual } from 'react-redux'
import { useAppSelector } from '../app/hooks'
import { Users } from 'lucide-react'
import Tabs from '../components/common/Tabs'
import BrowseSection from '../components/project/BrowseSection'
import EmptyState from '../components/common/EmptyState'
import { selectFollowingIds } from '../features/users/usersSlice'
import { ME_ID, selectCurrentUser } from '../features/auth/authSlice'

export default function ForYou({ initialTab = 'for-you' }) {
  const [tab, setTab] = useState(initialTab)
  const me = useAppSelector(selectCurrentUser)
  const followingIds = useAppSelector(selectFollowingIds(ME_ID), shallowEqual)
  const followSet = useMemo(() => new Set(followingIds), [followingIds])
  const myFields = useMemo(() => {
    const skills = (me?.skills || []).map((s) => s.toLowerCase())
    return skills
  }, [me])

  const forYouFilter = useCallback(
    (p) => !myFields.length || myFields.some((s) => p.field.replace('-', '').includes(s.replace(/[^a-z]/g, '').slice(0, 4))) || p.featured,
    [myFields],
  )
  const followingFilter = useCallback((p) => followSet.has(p.ownerId), [followSet])

  return (
    <div className="container-x pt-8">
      <h1 className="font-display text-3xl font-extrabold">{tab === 'following' ? 'Following' : 'For You'}</h1>
      <p className="mt-1 text-ink-soft dark:text-neutral-400">
        {tab === 'following' ? 'The latest work from creators you follow.' : me ? 'Recommendations tuned to the skills on your profile.' : 'A personalised feed — sign in to tune it to your interests.'}
      </p>
      <Tabs className="mb-2 mt-4" tabs={[{ value: 'for-you', label: 'For You' }, { value: 'following', label: 'Following', count: me ? followSet.size : undefined }]} value={tab} onChange={setTab} />
      {tab === 'following' && !me ? (
        <EmptyState icon={Users} title="Sign in to see your Following feed" text="Follow creators to get their newest projects here." action={<Link to="/login?next=/following" className="btn-primary">Sign In</Link>} />
      ) : tab === 'following' && followSet.size === 0 ? (
        <EmptyState icon={Users} title="You're not following anyone yet" text="Find creators you love and hit Follow." action={<Link to="/freelancers" className="btn-primary">Find creators</Link>} />
      ) : (
        <BrowseSection key={tab} baseFilter={tab === 'following' ? followingFilter : forYouFilter} defaultSort={tab === 'following' ? 'recent' : 'recommended'} />
      )}
    </div>
  )
}
