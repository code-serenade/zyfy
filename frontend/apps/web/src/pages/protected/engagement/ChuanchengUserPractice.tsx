import { useLocation } from "react-router"
import ChuanchengUserShell from "@/pages/protected/engagement/ChuanchengUserShell"

export default function ChuanchengUserPracticePage() {
  const location = useLocation()
  return (
    <ChuanchengUserShell title="我的实战" subtitle="用户中心 · 实战演练与病例跟进" pathname={location.pathname}>
      <section className="rounded-xl bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#f5f5f5] text-4xl text-[#999]">📄</div>
        <p className="mt-4 text-base text-[#666]">暂无实战项目</p>
        <p className="mt-2 text-sm text-[#bbb]">完成课程后可进入实战演练，系统会同步记录实战成果。</p>
      </section>
    </ChuanchengUserShell>
  )
}
