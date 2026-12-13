import { Award } from 'lucide-react'
import BrowseSection from '../components/project/BrowseSection'

const bestFilter = (p) => p.bestOf || p.baseAppreciations > 2000

export default function BestOf() {
  return (
    <div className="container-x pt-8">
      <div className="mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-700 p-8 text-white sm:p-12">
        <Award size={36} />
        <h1 className="mt-3 font-display text-4xl font-extrabold">Best of CreativeHub</h1>
        <p className="mt-2 max-w-xl text-emerald-50/90">Our curators’ picks of the most outstanding work published on CreativeHub, updated daily.</p>
      </div>
      <BrowseSection baseFilter={bestFilter} />
    </div>
  )
}
