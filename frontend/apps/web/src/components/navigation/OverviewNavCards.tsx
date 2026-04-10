import { Link } from "react-router"

export interface OverviewNavItem {
  to: string
  label: string
  desc: string
}

interface OverviewNavCardsProps {
  items: OverviewNavItem[]
  columnsClassName?: string
}

export default function OverviewNavCards({
  items,
  columnsClassName = "md:grid-cols-2",
}: OverviewNavCardsProps) {
  return (
    <section className={`grid gap-4 ${columnsClassName}`}>
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className="group rounded-2xl border border-(--app-border) bg-(--app-surface) p-5 transition-colors hover:border-blue-400"
        >
          <p className="text-base font-semibold">{item.label}</p>
          <p className="mt-1 text-sm text-(--app-muted-text)">{item.desc}</p>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-blue-600">{item.to}</span>
            <span className="text-(--app-muted-text) transition-colors group-hover:text-blue-600">
              进入
            </span>
          </div>
        </Link>
      ))}
    </section>
  )
}
