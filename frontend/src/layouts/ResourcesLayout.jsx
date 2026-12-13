import { NavLink, Outlet } from 'react-router-dom'
import ProUpsell from '../components/resources/ProUpsell'

const RESOURCE_TABS = [
  ['/resources', 'Overview'],
  ['/resources/guides', 'Career Guides'],
  ['/resources/commissions', 'Commissioned Projects'],
  ['/resources/apprenticeship', 'Creative Apprenticeship'],
]

// Sub-nav measured from the reference: 61px bar, 12px/15px padding, 36px pills (24px radius, 0 20px, 14px/600), 1px #E8E8E8 bottom border.
export default function ResourcesLayout() {
  return (
    <div className="bg-white dark:bg-neutral-950">
      <div className="border-b border-line px-[15px] py-3 dark:border-neutral-800">
        <ul className="flex justify-start gap-1 overflow-x-auto scrollbar-none sm:justify-center">
          {RESOURCE_TABS.map(([to, label]) => (
            <li key={to} className="shrink-0">
              <NavLink
                to={to}
                end={to === '/resources'}
                className={({ isActive }) =>
                  `inline-flex h-9 items-center rounded-[24px] px-5 text-[14px] font-semibold leading-none ${
                    isActive ? 'bg-ink text-white dark:bg-white dark:text-ink' : 'text-ink hover:bg-neutral-100 dark:text-white dark:hover:bg-neutral-800'
                  }`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
      <Outlet />
      <ProUpsell />
    </div>
  )
}
