import { useState } from "react"
import { useLocation } from "react-router"
import ChuanchengUserShell from "@/pages/protected/engagement/ChuanchengUserShell"

type CertificateItem = {
  title: string
  level: string
  icon: string
  acquiredAt: string
  validity: string
  tone: "orange" | "green" | "violet"
}

type PendingClaim = {
  title: string
  desc: string
  icon: string
  tone: "orange" | "green" | "purple"
}

const certificates: CertificateItem[] = [
  { title: "扶阳医学入门结业证书", level: "初级认证", icon: "📜", acquiredAt: "2024-12-15", validity: "永久", tone: "orange" },
  { title: "《医理真传》研读证书", level: "课程结业", icon: "🏆", acquiredAt: "2024-11-20", validity: "永久", tone: "green" },
  { title: "阳主阴从论研修证书", level: "理论研修", icon: "🎓", acquiredAt: "2024-10-08", validity: "永久", tone: "violet" },
]

const pendingClaims: PendingClaim[] = [
  { title: "脉诊技能认证证书（初级）", desc: "您已完成脉诊技能认证考核，可申领证书", icon: "🩺", tone: "orange" },
  { title: "方剂学基础结业证书", desc: "您已完成方剂学基础课程学习，可申领证书", icon: "💊", tone: "green" },
  { title: "《卢氏临证实验录》研读证书", desc: "您已完成卢氏临证案例学习，可申领证书", icon: "📚", tone: "purple" },
]

function toneClass(tone: CertificateItem["tone"]) {
  if (tone === "orange") return "bg-[linear-gradient(135deg,#ff6633_0%,#ff8855_100%)]"
  if (tone === "green") return "bg-[linear-gradient(135deg,#4caf50_0%,#8bc34a_100%)]"
  return "bg-[linear-gradient(135deg,#667eea_0%,#764ba2_100%)]"
}

function pendingToneClass(tone: PendingClaim["tone"]) {
  if (tone === "orange") return "bg-[linear-gradient(135deg,#ff6633_0%,#ff8855_100%)]"
  if (tone === "green") return "bg-[linear-gradient(135deg,#4caf50_0%,#8bc34a_100%)]"
  return "bg-[linear-gradient(135deg,#9b59b6_0%,#8e44ad_100%)]"
}

export default function ChuanchengUserCertificatesPage() {
  const location = useLocation()
  const [tab, setTab] = useState<"mine" | "pending">("mine")

  return (
    <ChuanchengUserShell title="我的证书" subtitle="用户中心 · 证书资产管理" pathname={location.pathname}>
      <section className="space-y-4 rounded-xl bg-white p-6 shadow-sm">
        <div className="flex border-b border-[#e8e8e8] text-sm">
          <button type="button" onClick={() => setTab("mine")} className={`relative px-4 py-3 ${tab === "mine" ? "font-medium text-[#333]" : "text-[#666]"}`}>
            我的证书
            {tab === "mine" ? <span className="absolute right-1/2 bottom-0 h-[3px] w-10 translate-x-1/2 rounded bg-[#ff6633]" /> : null}
          </button>
          <button type="button" onClick={() => setTab("pending")} className={`relative px-4 py-3 ${tab === "pending" ? "font-medium text-[#333]" : "text-[#666]"}`}>
            待申领
            {tab === "pending" ? <span className="absolute right-1/2 bottom-0 h-[3px] w-10 translate-x-1/2 rounded bg-[#ff6633]" /> : null}
          </button>
        </div>

        {tab === "mine" ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {certificates.map((item) => (
              <article key={item.title} className="overflow-hidden rounded-xl border border-[#f0f0f0] shadow-sm">
                <div className={`${toneClass(item.tone)} p-5 text-center text-white`}>
                  <p className="text-4xl">{item.icon}</p>
                  <p className="mt-2 text-base font-semibold">{item.title}</p>
                  <p className="mt-1 text-xs opacity-90">{item.level}</p>
                </div>
                <div className="space-y-3 p-4 text-sm text-[#666]">
                  <div className="flex items-center justify-between">
                    <span>获得时间：{item.acquiredAt}</span>
                    <span>有效期：{item.validity}</span>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" className="h-9 flex-1 rounded-md bg-[#ff6633] text-white">查看证书</button>
                    <button type="button" className="h-9 flex-1 rounded-md border border-[#ddd] text-[#666]">下载</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {pendingClaims.map((item) => (
              <article key={item.title} className="flex items-center gap-4 rounded-lg border border-[#f0f0f0] bg-white p-4">
                <div className={`${pendingToneClass(item.tone)} flex h-14 w-14 items-center justify-center rounded-lg text-2xl text-white`}>{item.icon}</div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-[#333]">{item.title}</p>
                  <p className="text-xs text-[#666]">{item.desc}</p>
                </div>
                <button type="button" className="h-9 rounded-md bg-[#ff6633] px-4 text-sm text-white">立即申领</button>
              </article>
            ))}
          </div>
        )}
      </section>
    </ChuanchengUserShell>
  )
}
