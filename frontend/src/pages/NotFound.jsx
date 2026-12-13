import { Link } from 'react-router-dom'
import { useAppSelector } from '../app/hooks'
import { FIELDS } from '../data/fields'
import { selectPublishedProjects } from '../features/projects/projectsSlice'
import ProjectCard from '../components/project/ProjectCard'

export default function NotFound() {
  const projects = useAppSelector(selectPublishedProjects).filter((p) => p.featured).slice(0, 6)
  return (
    <div className="container-x py-16 text-center">
      <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Oops! We can’t find that page.</h1>
      <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-x-6 gap-y-2 text-lg">
        {FIELDS.map((f) => <Link key={f.slug} to={`/fields/${f.slug}`} className="text-brand hover:underline">{f.name}</Link>)}
      </div>
      <div className="mt-12 grid gap-6 text-left sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {projects.map((p) => <ProjectCard key={p.id} project={p} />)}
      </div>
      <Link to="/" className="btn-primary btn-lg mt-10">Back to home</Link>
    </div>
  )
}
