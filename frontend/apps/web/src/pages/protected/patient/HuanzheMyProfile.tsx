import { useMemo, useState } from "react"
import { Link } from "react-router"
import { useMutation, useQuery } from "@tanstack/react-query"
import {
  listChatConversationsApi,
  listPatientCoursesApi,
  listPatientPrescriptionsApi,
  meApi,
  updateProfileApi,
} from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { showGlobalError } from "@/components/system/showGlobalError"
import { toast } from "@workspace/ui-components/stable/toast"

function courseStatusText(status: string) {
  switch (status) {
    case "ongoing":
      return { label: "进行中", className: "bg-[#fff5e6] text-[#b77617] border-[#d7a64c]" }
    case "healed":
      return { label: "已治愈", className: "bg-[#ebf8ef] text-[#2e8a4c] border-[#59a275]" }
    case "paused":
      return { label: "已暂停", className: "bg-[#f1f1f1] text-[#666] border-[#a6a6a6]" }
    default:
      return { label: status, className: "bg-[#f1f1f1] text-[#666] border-[#a6a6a6]" }
  }
}

export default function HuanzheMyProfilePage() {
  const [authUserId] = useState(getAuthUserId())
  const [displayName, setDisplayName] = useState("")
  const [avatar, setAvatar] = useState("")

  const profileQuery = useQuery({ queryKey: ["huanzhe", "my-profile"], queryFn: () => meApi() })
  const coursesQuery = useQuery({
    queryKey: ["huanzhe", "profile-courses", authUserId],
    queryFn: () => listPatientCoursesApi({ auth_user_id: authUserId }),
  })
  const prescriptionsQuery = useQuery({
    queryKey: ["huanzhe", "profile-prescriptions", authUserId],
    queryFn: () => listPatientPrescriptionsApi({ auth_user_id: authUserId }),
  })
  const conversationsQuery = useQuery({
    queryKey: ["huanzhe", "profile-conversations", authUserId],
    queryFn: () => listChatConversationsApi({ auth_user_id: authUserId }),
  })

  const updateMutation = useMutation({
    mutationFn: () =>
      updateProfileApi({
        displayName: displayName || undefined,
        avatar: avatar || undefined,
      }),
    onSuccess: () => {
      toast.success("资料已更新")
      profileQuery.refetch()
      setDisplayName("")
      setAvatar("")
    },
    onError: (e) => showGlobalError(e),
  })

  const stats = useMemo(() => {
    const courses = coursesQuery.data ?? []
    return {
      totalCourses: courses.length,
      totalConsultations: courses.length,
      totalPrescriptions: (prescriptionsQuery.data ?? []).length,
      totalCommunications: (conversationsQuery.data ?? []).length,
    }
  }, [coursesQuery.data, prescriptionsQuery.data, conversationsQuery.data])

  const userName = profileQuery.data?.name || "患者"

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-1">
      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 px-6 py-5 shadow-[0_12px_28px_rgba(68,51,15,0.1)]">
        <h2 className="text-xl font-semibold text-[#6e1717]">个人档案</h2>
        <p className="mt-1 text-sm text-[#6f6654]">查看健康档案、病程统计与常用功能入口。</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="text-sm font-medium text-[#56482e]">auth_user_id</label>
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 p-8 shadow-[0_12px_28px_rgba(68,51,15,0.1)]">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex flex-col gap-5 md:flex-row md:items-start">
            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[linear-gradient(135deg,#d4af37_0%,#bf8924_100%)] text-4xl font-bold text-white shadow-[0_10px_26px_rgba(135,103,33,0.35)]">
              {(userName || "患").charAt(0)}
            </div>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-3xl font-bold text-[#2f2f2f]">{userName}</h3>
                <span className="rounded-full bg-[#f9ebf0] px-3 py-1 text-xs font-semibold text-[#b2577d]">账号已认证</span>
              </div>
              <div className="grid gap-2 text-sm text-[#5f584b] md:grid-cols-2 md:gap-x-8">
                <p>用户ID：{profileQuery.data?.id || "-"}</p>
                <p>账号昵称：{profileQuery.data?.name || "-"}</p>
                <p>邮箱：{profileQuery.data?.email || "-"}</p>
                <p>头像状态：{profileQuery.data?.avatar ? "已设置" : "未设置"}</p>
              </div>
              <p className="max-w-2xl break-all text-xs text-[#7f755f]">头像地址：{profileQuery.data?.avatar || "未设置"}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link to="/huanzhe/patient-chat" className="inline-flex h-10 items-center rounded-lg bg-[linear-gradient(135deg,#3b82f6_0%,#2563eb_100%)] px-4 text-sm font-semibold text-white">
              医患沟通
            </Link>
            <Link to="/huanzhe/consultation-apply" className="inline-flex h-10 items-center rounded-lg bg-[linear-gradient(135deg,#2f9a4f_0%,#3cb166_100%)] px-4 text-sm font-semibold text-white">
              申请问诊
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <article className="rounded-2xl bg-white p-6 shadow-[0_10px_22px_rgba(0,0,0,0.08)]">
          <p className="text-sm text-[#666]">累计病程</p>
          <p className="mt-2 text-4xl font-bold text-[#2f2f2f]">{stats.totalCourses}</p>
          <p className="mt-1 text-xs text-[#8a8a8a]">历史治疗记录</p>
        </article>
        <article className="rounded-2xl bg-white p-6 shadow-[0_10px_22px_rgba(0,0,0,0.08)]">
          <p className="text-sm text-[#666]">诊疗次数</p>
          <p className="mt-2 text-4xl font-bold text-[#2f2f2f]">{stats.totalConsultations}</p>
          <p className="mt-1 text-xs text-[#8a8a8a]">病程就诊记录</p>
        </article>
        <article className="rounded-2xl bg-white p-6 shadow-[0_10px_22px_rgba(0,0,0,0.08)]">
          <p className="text-sm text-[#666]">处方总数</p>
          <p className="mt-2 text-4xl font-bold text-[#2f2f2f]">{stats.totalPrescriptions}</p>
          <p className="mt-1 text-xs text-[#8a8a8a]">中药处方记录</p>
        </article>
        <article className="rounded-2xl bg-white p-6 shadow-[0_10px_22px_rgba(0,0,0,0.08)]">
          <p className="text-sm text-[#666]">沟通次数</p>
          <p className="mt-2 text-4xl font-bold text-[#2f2f2f]">{stats.totalCommunications}</p>
          <p className="mt-1 text-xs text-[#8a8a8a]">医患交流记录</p>
        </article>
      </section>

      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 p-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
        <h3 className="text-lg font-semibold text-[#6e1717]">就诊历史概览</h3>
        <div className="mt-4 space-y-3">
          {(coursesQuery.data ?? []).map((course) => {
            const status = courseStatusText(course.status)
            return (
              <article key={course.course_id} className={`rounded-xl border-l-4 bg-[#fdfbf7] px-5 py-4 ${status.className}`}>
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-1">
                    <p className="text-base font-semibold text-[#2f2f2f]">{course.disease_name}</p>
                    <p className="text-xs text-[#6e6555]">病程号：{course.course_id}</p>
                    <p className="text-xs text-[#6e6555]">起始日期：{course.start_date}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>{status.label}</span>
                    <Link to="/huanzhe/my-courses" className="inline-flex h-9 items-center rounded-lg border border-[#d4af37] px-4 text-sm text-[#b37f10] hover:bg-[#fff4dd]">
                      查看详情
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
          {(coursesQuery.data ?? []).length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#ead9b5] bg-[#fffbf3] px-5 py-8 text-center text-sm text-[#846a35]">
              暂无病程数据。
            </div>
          ) : null}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Link to="/huanzhe/my-courses" className="rounded-2xl border border-[#ecdcb8] bg-white p-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)] hover:bg-[#fffcf5]">
          <h4 className="text-lg font-semibold text-[#2f2f2f]">我的病程</h4>
          <p className="mt-2 text-sm text-[#6b6252]">查看治疗病程与报告时间线。</p>
        </Link>
        <Link to="/huanzhe/my-prescriptions-by-course" className="rounded-2xl border border-[#ecdcb8] bg-white p-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)] hover:bg-[#fffcf5]">
          <h4 className="text-lg font-semibold text-[#2f2f2f]">处方归档</h4>
          <p className="mt-2 text-sm text-[#6b6252]">按病程查看处方变化与配送状态。</p>
        </Link>
        <Link to="/huanzhe/personal-timeline" className="rounded-2xl border border-[#ecdcb8] bg-white p-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)] hover:bg-[#fffcf5]">
          <h4 className="text-lg font-semibold text-[#2f2f2f]">健康数据流</h4>
          <p className="mt-2 text-sm text-[#6b6252]">查看舌图、井穴与关键健康事件。</p>
        </Link>
      </section>

      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 p-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
        <h3 className="text-lg font-semibold text-[#6e1717]">资料维护</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder="显示姓名"
            className="h-10 rounded-lg border border-[#e6d8b8] px-3 text-sm outline-none focus:border-[#d4af37]"
          />
          <input
            value={avatar}
            onChange={(event) => setAvatar(event.target.value)}
            placeholder="头像地址（URL）"
            className="h-10 rounded-lg border border-[#e6d8b8] px-3 text-sm outline-none focus:border-[#d4af37]"
          />
        </div>
        <button
          type="button"
          onClick={() => updateMutation.mutate()}
          disabled={updateMutation.isPending || (!displayName.trim() && !avatar.trim())}
          className="mt-4 inline-flex h-10 items-center rounded-full bg-[linear-gradient(135deg,#d4af37_0%,#f59e0b_100%)] px-6 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {updateMutation.isPending ? "保存中..." : "保存资料"}
        </button>
      </section>
    </div>
  )
}

