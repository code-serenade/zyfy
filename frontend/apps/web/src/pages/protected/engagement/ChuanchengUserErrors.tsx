import { useLocation } from "react-router"
import ChuanchengUserShell from "@/pages/protected/engagement/ChuanchengUserShell"

export default function ChuanchengUserErrorsPage() {
  const location = useLocation()
  return (
    <ChuanchengUserShell title="错题集" subtitle="用户中心 · 练习错题回顾" pathname={location.pathname}>
      <section className="rounded-xl bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#f5f5f5] text-4xl text-[#999]">📝</div>
        <p className="mt-4 text-base text-[#666]">暂无错题数据</p>
        <p className="mt-2 text-sm text-[#bbb]">错题集会在完成班级测验后自动汇总，方便反复练习。</p>
      </section>
    </ChuanchengUserShell>
  )
}
