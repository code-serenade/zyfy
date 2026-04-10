import { useLocation } from "react-router"
import ChuanchengUserShell from "@/pages/protected/engagement/ChuanchengUserShell"

export default function ChuanchengUserEarningsPage() {
  const location = useLocation()

  return (
    <ChuanchengUserShell title="实战收益" subtitle="用户中心 · 收益与奖励看板" pathname={location.pathname}>
      <section className="space-y-5">
        <div className="grid gap-4 md:grid-cols-3">
          <article className="rounded-xl bg-[linear-gradient(135deg,#ff6633_0%,#ff8855_100%)] p-5 text-white shadow-lg shadow-[#ff663344]">
            <p className="text-sm opacity-90">本月收益</p>
            <p className="mt-2 text-4xl font-bold">¥0</p>
            <p className="mt-1 text-xs opacity-80">本月暂无收益</p>
          </article>
          <article className="rounded-xl bg-[linear-gradient(135deg,#52c41a_0%,#73d13d_100%)] p-5 text-white shadow-lg shadow-[#52c41a44]">
            <p className="text-sm opacity-90">累计收益</p>
            <p className="mt-2 text-4xl font-bold">¥0</p>
            <p className="mt-1 text-xs opacity-80">总计收益金额</p>
          </article>
          <article className="rounded-xl bg-[linear-gradient(135deg,#1890ff_0%,#40a9ff_100%)] p-5 text-white shadow-lg shadow-[#1890ff44]">
            <p className="text-sm opacity-90">待发放奖励</p>
            <p className="mt-2 text-4xl font-bold">¥0</p>
            <p className="mt-1 text-xs opacity-80">待审核发放</p>
          </article>
        </div>

        <article className="rounded-xl bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#f5f5f5] text-4xl text-[#999]">📊</div>
          <p className="mt-4 text-base text-[#666]">没有相关数据</p>
        </article>
      </section>
    </ChuanchengUserShell>
  )
}
