import { useSearchParams } from 'react-router-dom'
import BrowseSection from '../components/project/BrowseSection'
import Tabs from '../components/common/Tabs'

const TABS = [
  { value: 'for-you', label: 'For You', sort: 'recommended' },
  { value: 'best', label: 'Best of CreativeHub', sort: 'recommended', filter: (p) => p.bestOf },
  { value: 'featured', label: 'Featured', sort: 'recommended', filter: (p) => p.featured },
  { value: 'appreciated', label: 'Most Appreciated', sort: 'appreciated' },
  { value: 'viewed', label: 'Most Viewed', sort: 'viewed' },
  { value: 'recent', label: 'Most Recent', sort: 'recent' },
]

export default function Discover() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((t) => t.value === params.get('tab')) || TABS[0]
  return (
    <div className="container-x pt-8">
      <h1 className="font-display text-3xl font-extrabold">Discover</h1>
      <p className="mt-1 text-ink-soft dark:text-neutral-400">Hand-picked projects, trending work and fresh uploads from the community.</p>
      <Tabs
        className="mb-2 mt-4"
        tabs={TABS}
        value={tab.value}
        onChange={(v) => {
          const t = TABS.find((x) => x.value === v)
          const next = new URLSearchParams(params)
          next.set('tab', v)
          if (t.sort === 'recommended') next.delete('sort')
          else next.set('sort', t.sort)
          setParams(next)
        }}
      />
      <BrowseSection key={tab.value} baseFilter={tab.filter} defaultSort="recommended" />
    </div>
  )
}
