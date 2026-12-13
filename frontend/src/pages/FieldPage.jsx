import { useCallback, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAppSelector } from '../app/hooks'
import { FileQuestion } from 'lucide-react'
import Img from '../components/common/Img'
import BrowseSection from '../components/project/BrowseSection'
import EmptyState from '../components/common/EmptyState'
import Avatar from '../components/common/Avatar'
import FollowButton from '../components/user/FollowButton'
import { fieldBySlug } from '../data/fields'
import { selectPublishedProjects } from '../features/projects/projectsSlice'
import { selectAllUsers } from '../features/users/usersSlice'
import { compact } from '../utils/format'

export default function FieldPage() {
  const { category } = useParams()
  const field = fieldBySlug(category)
  const projects = useAppSelector(selectPublishedProjects)
  const users = useAppSelector(selectAllUsers)
  const filter = useCallback((p) => p.field === category, [category])
  const topCreators = useMemo(() => {
    const ids = [...new Set(projects.filter((p) => p.field === category).map((p) => p.ownerId))]
    return ids.map((id) => users.find((u) => u.id === id)).filter(Boolean).slice(0, 6)
  }, [projects, users, category])
  const total = projects.filter((p) => p.field === category).length
  const views = projects.filter((p) => p.field === category).reduce((n, p) => n + p.views, 0)

  if (!field) return <EmptyState icon={FileQuestion} title="Unknown creative field" action={<Link to="/fields" className="btn-primary">See all fields</Link>} />

  return (
    <>
      <section className="relative h-64 overflow-hidden sm:h-72">
        <Img src={`https://picsum.photos/seed/${field.seed}/1800/500`} seed={field.slug} className="absolute inset-0 h-full w-full object-cover" alt="" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />
        <div className="container-x relative flex h-full flex-col justify-end pb-8 text-white">
          <span className="text-sm font-semibold uppercase tracking-widest opacity-80">Creative Field</span>
          <h1 className="font-display text-4xl font-extrabold sm:text-5xl">{field.name}</h1>
          <p className="mt-2 text-sm opacity-90">{total} projects · {compact(views)} views</p>
        </div>
      </section>
      <div className="container-x pt-6">
        {topCreators.length > 0 && (
          <div className="mb-4 flex gap-4 overflow-x-auto pb-2 scrollbar-none">
            {topCreators.map((u) => (
              <div key={u.id} className="flex shrink-0 items-center gap-3 rounded-full border border-line py-1.5 pl-1.5 pr-2 dark:border-neutral-800">
                <Avatar user={u} size="sm" />
                <Link to={`/profile/${u.username}`} className="text-sm font-semibold hover:underline">{u.name}</Link>
                <FollowButton userId={u.id} size="sm" />
              </div>
            ))}
          </div>
        )}
        <BrowseSection key={category} baseFilter={filter} hideField />
      </div>
    </>
  )
}
