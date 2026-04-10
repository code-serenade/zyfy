import { Link } from "react-router"

interface FeedbackFloatButtonProps {
  to: string
}

export default function FeedbackFloatButton({ to }: FeedbackFloatButtonProps) {
  return (
    <div className="group fixed right-6 bottom-20 z-40">
      <Link
        to={to}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,#f59e0b_0%,#ea580c_100%)] text-2xl text-white shadow-[0_12px_28px_rgba(234,88,12,0.35)] transition hover:-translate-y-1 hover:scale-105"
        aria-label="建议反馈"
      >
        💡
      </Link>
      <div className="pointer-events-none absolute top-1/2 right-16 -translate-y-1/2 rounded-lg bg-[#111827] px-3 py-2 text-xs whitespace-nowrap text-white opacity-0 shadow transition group-hover:opacity-100">
        建议反馈
      </div>
    </div>
  )
}
