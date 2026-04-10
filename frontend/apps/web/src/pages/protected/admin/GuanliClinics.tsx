import { useMemo, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createAdminClinicApi,
  listAdminClinicsApi,
  updateAdminClinicApi,
  type ClinicItem,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { Button } from "@workspace/ui-components/stable/button"
import { Input } from "@workspace/ui-components/stable/input"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const ADMIN_FLOW_STEPS = ["医生管理", "患者管理", "病案管理", "机构管理", "订阅套餐", "批量导入"] as const
const CLINIC_STATUS_OPTIONS = ["all", "active", "inactive"] as const

function clinicQueryKey(authUserId: string, status: string) {
  return ["admin", "clinics", authUserId, status] as const
}

export default function AdminClinicsPage() {
  const [authUserId] = useState(getAuthUserId())
  const [status, setStatus] = useState("")
  const [name, setName] = useState("")
  const [contactPhone, setContactPhone] = useState("")
  const [address, setAddress] = useState("")
  const navigate = useNavigate()
  const location = useLocation()
  const isGuanliRoute = location.pathname.startsWith("/guanli/")
  const prevPath = isGuanliRoute ? "/guanli/admin-records" : "/admin/records"
  const nextPath = isGuanliRoute ? "/guanli/admin-subscriptions" : "/admin/subscriptions"

  const queryClient = useQueryClient()

  const clinicsQuery = useQuery({
    queryKey: clinicQueryKey(authUserId, status),
    queryFn: () =>
      listAdminClinicsApi({
        auth_user_id: authUserId,
        status: status || undefined,
      }),
  })

  const createMutation = useMutation({
    mutationFn: () =>
      createAdminClinicApi({
        auth_user_id: authUserId,
        name,
        contact_phone: contactPhone || undefined,
        address: address || undefined,
        status: "active",
      }),
    onSuccess: () => {
      toast.success("诊所已创建")
      setName("")
      setContactPhone("")
      setAddress("")
      queryClient.invalidateQueries({
        queryKey: clinicQueryKey(authUserId, status),
      })
    },
    onError: (e) => showGlobalError(e),
  })

  const toggleStatusMutation = useMutation({
    mutationFn: ({ clinic }: { clinic: ClinicItem }) =>
      updateAdminClinicApi(clinic.clinic_id, {
        auth_user_id: authUserId,
        status: clinic.status === "active" ? "inactive" : "active",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: clinicQueryKey(authUserId, status),
      })
    },
    onError: (e) => showGlobalError(e),
  })

  const canSubmit = useMemo(
    () => name.trim().length > 0 && authUserId.trim().length > 0,
    [name, authUserId]
  )

  const clinics = clinicsQuery.data ?? []
  const activeCount = useMemo(
    () => clinics.filter((clinic) => clinic.status === "active").length,
    [clinics]
  )
  const inactiveCount = useMemo(
    () => clinics.filter((clinic) => clinic.status !== "active").length,
    [clinics]
  )

  const operationTips = useMemo(
    () => [
      `启用机构 ${activeCount} 家，建议优先检查联系方式缺失机构。`,
      `停用/待启用机构 ${inactiveCount} 家，建议确认停用原因。`,
      `当前筛选状态：${status || "all"}，可结合列表逐条核验。`,
    ],
    [activeCount, inactiveCount, status]
  )
  const workflowNotes = useMemo(
    () => [
      "主流程：先筛选诊所并核验基础信息，再维护状态并流转到订阅管理。",
      `启用 ${activeCount} 家，停用/待启用 ${inactiveCount} 家。`,
      `当前筛选：${status || "all"}。`,
    ],
    [activeCount, inactiveCount, status]
  )

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-3xl border border-[#e6dccf] bg-gradient-to-r from-[#fff7ed] via-[#fffbf5] to-[#f7efe7] p-6 shadow-sm">
        <p className="text-xs font-medium tracking-[0.24em] text-[#a16207]">ADMIN CLINIC WORKBENCH</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#7c2d12]">诊所资源管理台</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#9a3412]">
          对齐原型的管理路径：先筛选并刷新诊所池，再录入新诊所，最后在列表中执行状态流转与信息核验。
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-[#f3e8d7] bg-[#fff] px-3 py-1 text-[#7c2d12]">
            当前账号：{authUserId}
          </span>
          <span className="rounded-full border border-[#f3e8d7] bg-[#fff] px-3 py-1 text-[#7c2d12]">
            诊所总数：{clinics.length}
          </span>
        </div>
        <p className="mt-3 text-sm text-[#7c2d12]">流程第 4/6 步：机构管理</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {ADMIN_FLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx < 3
                  ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]"
                  : idx === 3
                    ? "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"
                    : "border-[#e5e7eb] bg-white text-[#6b7280]"
              }`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-4 rounded-2xl border border-[#f3e8d7] bg-white/90 p-4">
          <p className="text-sm font-semibold text-[#7c2d12]">主流程动作</p>
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            {workflowNotes.map((tip) => (
              <p key={tip} className="rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 py-2 text-xs text-[#7c2d12]">
                {tip}
              </p>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => navigate(prevPath)} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">上一步：病案管理</button>
            <button type="button" onClick={() => navigate(nextPath)} className="h-10 rounded-lg bg-[#8b1a1a] px-4 text-sm font-semibold text-white">主流程下一步：订阅套餐</button>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-[#e5e7eb] bg-white p-4">
          <p className="text-xs text-[#6b7280]">总诊所数</p>
          <p className="mt-2 text-2xl font-semibold text-[#111827]">{clinics.length}</p>
        </div>
        <div className="rounded-2xl border border-[#dcfce7] bg-[#f0fdf4] p-4">
          <p className="text-xs text-[#166534]">启用中</p>
          <p className="mt-2 text-2xl font-semibold text-[#166534]">{activeCount}</p>
        </div>
        <div className="rounded-2xl border border-[#fee2e2] bg-[#fff1f2] p-4">
          <p className="text-xs text-[#9f1239]">停用/待启用</p>
          <p className="mt-2 text-2xl font-semibold text-[#9f1239]">{inactiveCount}</p>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        {operationTips.map((tip) => (
          <article key={tip} className="rounded-2xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
            <p className="text-sm text-[#374151]">{tip}</p>
          </article>
        ))}
      </section>

      <section className="rounded-2xl border border-(--app-border) bg-white p-5">
        <h3 className="mb-3 text-lg font-semibold text-[#111827]">筛选与刷新</h3>
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto] md:items-end">
          <div>
            <p className="mb-1 text-sm text-(--app-muted-text)">状态筛选</p>
            <select
              value={status || "all"}
              onChange={(e) => setStatus(e.target.value === "all" ? "" : e.target.value)}
              className="h-10 w-full rounded-md border border-[#e5e7eb] bg-white px-3 text-sm"
            >
              {CLINIC_STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
          <Button type="button" variant="outline" onClick={() => clinicsQuery.refetch()} disabled={clinicsQuery.isFetching}>
            {clinicsQuery.isFetching ? "刷新中..." : "刷新列表"}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setStatus("")}>
            清空筛选
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-(--app-border) bg-white p-5">
        <h3 className="mb-3 text-lg font-semibold text-[#111827]">新增诊所</h3>
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <p className="mb-1 text-sm text-(--app-muted-text)">诊所名称</p>
            <Input value={name} onValueChange={setName} placeholder="请输入诊所名称" />
          </div>
          <div>
            <p className="mb-1 text-sm text-(--app-muted-text)">联系电话</p>
            <Input value={contactPhone} onValueChange={setContactPhone} placeholder="请输入联系电话" />
          </div>
          <div>
            <p className="mb-1 text-sm text-(--app-muted-text)">地址</p>
            <Input value={address} onValueChange={setAddress} placeholder="请输入诊所地址" />
          </div>
        </div>
        <div className="mt-4">
          <Button
            type="button"
            onClick={() => createMutation.mutate()}
            disabled={!canSubmit || createMutation.isPending}
          >
            {createMutation.isPending ? "创建中..." : "创建诊所"}
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-(--app-border) bg-white p-5">
        <h3 className="mb-3 text-lg font-semibold text-[#111827]">诊所列表与状态维护</h3>
        {clinicsQuery.isLoading ? <p>加载中...</p> : null}
        {clinicsQuery.error ? <p className="text-red-600">加载失败</p> : null}
        <div className="space-y-3">
          {clinics.map((clinic) => (
            <div key={clinic.clinic_id} className="rounded-2xl border border-[#e5e7eb] bg-[#fcfcfd] p-4">
              <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <p className="font-semibold text-[#111827]">{clinic.name}</p>
                  <p className="text-sm text-(--app-muted-text)">ID：{clinic.clinic_id}</p>
                  <p className="text-sm text-(--app-muted-text)">联系电话：{clinic.contact_phone || "-"}</p>
                  <p className="text-sm text-(--app-muted-text)">地址：{clinic.address || "-"}</p>
                </div>
                <div className="flex items-center gap-2 md:justify-end">
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${
                      clinic.status === "active" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {clinic.status === "active" ? "启用中" : "已停用"}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => toggleStatusMutation.mutate({ clinic })}
                    disabled={toggleStatusMutation.isPending}
                  >
                    切换状态
                  </Button>
                </div>
              </div>
            </div>
          ))}
          {clinics.length === 0 ? <p className="text-sm text-(--app-muted-text)">暂无诊所数据</p> : null}
        </div>
      </section>
    </div>
  )
}

