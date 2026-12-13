import { Link } from 'react-router-dom'
import { useAppSelector } from '../app/hooks'
import Img from '../components/common/Img'
import { FIELDS } from '../data/fields'
import { selectPublishedProjects } from '../features/projects/projectsSlice'

export default function FieldsIndex() {
  const projects = useAppSelector(selectPublishedProjects)
  return (
    <div className="container-x py-10">
      <h1 className="font-display text-3xl font-extrabold">Creative Fields</h1>
      <p className="mt-1 text-ink-soft">Browse every discipline on CreativeHub.</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {FIELDS.map((f) => {
          const items = projects.filter((p) => p.field === f.slug)
          return (
            <Link key={f.slug} to={`/fields/${f.slug}`} className="card group overflow-hidden hover:shadow-pop">
              <div className="grid grid-cols-2 gap-0.5">
                {items.slice(0, 4).map((p) => <Img key={p.id} src={p.cover} seed={p.id} className="aspect-[4/3] w-full object-cover" alt="" />)}
              </div>
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-2 font-bold"><span className="h-3 w-3 rounded-full" style={{ background: f.color }} />{f.name}</div>
                <span className="text-sm text-ink-soft">{items.length} projects</span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
