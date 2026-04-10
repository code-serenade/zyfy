import { useEffect, useState } from "react"
import { useLocation } from "react-router"
import { useMutation, useQuery } from "@tanstack/react-query"
import { meApi, updateProfileApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import ChuanchengUserShell from "@/pages/protected/engagement/ChuanchengUserShell"
import { toast } from "@workspace/ui-components/stable/toast"

export default function UserSettingsPage() {
  const location = useLocation()

  const profileQuery = useQuery({
    queryKey: ["engagement", "user-settings", "me"],
    queryFn: () => meApi(),
  })

  const [displayName, setDisplayName] = useState("")
  const [avatar, setAvatar] = useState("")

  useEffect(() => {
    if (!profileQuery.data) return
    setDisplayName(profileQuery.data.name || "")
    setAvatar(profileQuery.data.avatar || "")
  }, [profileQuery.data])

  const updateMutation = useMutation({
    mutationFn: () =>
      updateProfileApi({
        displayName: displayName || undefined,
        avatar: avatar || undefined,
      }),
    onSuccess: () => {
      toast.success("账号设置已保存")
      profileQuery.refetch()
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <ChuanchengUserShell title="个人设置" subtitle="用户中心 · 账号资料与头像管理" pathname={location.pathname}>
      <main className="space-y-5">
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-[#333]">我的资料</h2>
          <p className="mt-1 text-sm text-[#666]">维护昵称、头像与基础账号信息。</p>
        </section>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-4 border-b border-[#f0f0f0] pb-5">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[#667EEA] text-3xl text-white">
              {avatar ? <img src={avatar} alt="avatar" className="h-full w-full object-cover" /> : "用"}
            </div>
            <div>
              <button type="button" className="h-9 rounded-md bg-[#ff6633] px-4 text-sm text-white">上传头像</button>
              <p className="mt-2 text-xs text-[#999]">建议尺寸 200x200，支持 JPG/PNG</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm text-[#555]">
              <span>昵称</span>
              <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="h-10 w-full rounded-md border border-[#ddd] px-3 outline-none focus:border-[#ff6633]" placeholder="请输入昵称" />
            </label>
            <label className="space-y-2 text-sm text-[#555]">
              <span>头像地址</span>
              <input value={avatar} onChange={(e) => setAvatar(e.target.value)} className="h-10 w-full rounded-md border border-[#ddd] px-3 outline-none focus:border-[#ff6633]" placeholder="请输入头像 URL" />
            </label>
            <label className="space-y-2 text-sm text-[#555]">
              <span>邮箱</span>
              <input value={profileQuery.data?.email || ""} readOnly className="h-10 w-full rounded-md border border-[#eee] bg-[#fafafa] px-3 text-[#999]" />
            </label>
            <label className="space-y-2 text-sm text-[#555]">
              <span>用户 ID</span>
              <input value={profileQuery.data?.id || ""} readOnly className="h-10 w-full rounded-md border border-[#eee] bg-[#fafafa] px-3 text-[#999]" />
            </label>
          </div>

          <button
            type="button"
            onClick={() => updateMutation.mutate()}
            disabled={updateMutation.isPending}
            className="mt-6 h-11 w-52 rounded-md bg-[#ff6633] text-white disabled:opacity-60"
          >
            {updateMutation.isPending ? "保存中..." : "保存资料"}
          </button>
        </section>
      </main>
    </ChuanchengUserShell>
  )
}
