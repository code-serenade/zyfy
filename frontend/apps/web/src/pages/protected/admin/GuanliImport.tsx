import { useCallback, useEffect, useMemo, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { useMutation, useQuery } from "@tanstack/react-query"
import {
  createAdminImportJobApi,
  getAdminImportJobApi,
  type ImportJobItem,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { Button } from "@workspace/ui-components/stable/button"
import { Input } from "@workspace/ui-components/stable/input"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const HISTORY_STORAGE_KEY = "admin_import_jobs_history"
const ADMIN_FLOW_STEPS = ["医生管理", "患者管理", "病案管理", "机构管理", "订阅套餐", "批量导入"] as const
const JOB_TYPE_OPTIONS = [
  { value: "patient", label: "患者数据", hint: "姓名/手机号/性别/年龄" },
  { value: "prescription", label: "处方数据", hint: "患者/诊断/药物/剂数" },
] as const

function getStatusLabel(status: string) {
  if (status === "pending") return "待处理"
  if (status === "processing") return "处理中"
  if (status === "completed") return "已完成"
  if (status === "failed") return "失败"
  return status || "-"
}

function getStatusClass(status: string) {
  if (status === "completed") return "bg-green-100 text-green-700"
  if (status === "failed") return "bg-red-100 text-red-700"
  if (status === "processing") return "bg-blue-100 text-blue-700"
  return "bg-amber-100 text-amber-700"
}

function calcProgress(item: ImportJobItem | null) {
  if (!item) return 0
  if (item.total_count > 0) {
    return Math.min(100, Math.round(((item.success_count + item.failed_count) / item.total_count) * 100))
  }
  if (item.status === "completed") return 100
  return 0
}

function formatLocalTime(ts: string) {
  const parsed = Date.parse(ts)
  if (Number.isNaN(parsed)) return "-"
  return new Date(parsed).toLocaleString("zh-CN")
}

function upsertHistory(prev: ImportJobItem[], nextItem: ImportJobItem) {
  const merged = [nextItem, ...prev.filter((item) => item.import_job_id !== nextItem.import_job_id)]
  return merged.slice(0, 20)
}

export default function AdminImportJobsPage() {
  const [authUserId] = useState(getAuthUserId())
  const [jobType, setJobType] = useState("patient")
  const [fileName, setFileName] = useState("patients.json")
  const [queryJobId, setQueryJobId] = useState("")
  const [createdJob, setCreatedJob] = useState<ImportJobItem | null>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const isGuanliRoute = location.pathname.startsWith("/guanli/")
  const prevPath = isGuanliRoute ? "/guanli/admin-subscriptions" : "/admin/subscriptions"
  const homePath = isGuanliRoute ? "/guanli/home" : "/admin/dashboard"
  const [history, setHistory] = useState<ImportJobItem[]>(() => {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY)
    if (!raw) return []
    try {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history))
  }, [history])

  const createMutation = useMutation({
    mutationFn: () =>
      createAdminImportJobApi({
        auth_user_id: authUserId,
        job_type: jobType,
        file_name: fileName,
      }),
    onSuccess: (data) => {
      setCreatedJob(data)
      setQueryJobId(data.import_job_id)
      setHistory((prev) => upsertHistory(prev, data))
      toast.success("导入任务已创建")
    },
    onError: (e) => showGlobalError(e),
  })

  const detailQuery = useQuery({
    queryKey: ["admin", "import-job", authUserId, queryJobId],
    enabled: Boolean(queryJobId),
    queryFn: () =>
      getAdminImportJobApi(queryJobId, {
        auth_user_id: authUserId,
      }),
  })

  const detailData = detailQuery.data ?? null
  const refetchDetail = detailQuery.refetch

  const refreshDetail = useCallback(async () => {
    const result = await refetchDetail()
    if (result.data) {
      setHistory((prev) => upsertHistory(prev, result.data))
    }
    return result
  }, [refetchDetail])

  useEffect(() => {
    if (!queryJobId.trim()) return
    const running = detailData?.status === "pending" || detailData?.status === "processing"
    if (!running) return
    const timer = window.setInterval(() => {
      refreshDetail()
    }, 5000)
    return () => window.clearInterval(timer)
  }, [queryJobId, detailData?.status, refreshDetail])

  const progressPercent = useMemo(() => calcProgress(detailData), [detailData])
  const completedCount = useMemo(
    () => history.filter((item) => item.status === "completed").length,
    [history]
  )
  const failedCount = useMemo(() => history.filter((item) => item.status === "failed").length, [history])
  const runningCount = useMemo(
    () => history.filter((item) => item.status === "pending" || item.status === "processing").length,
    [history]
  )
  const totalProcessed = useMemo(
    () => history.reduce((sum, item) => sum + item.success_count + item.failed_count, 0),
    [history]
  )
  const totalFailed = useMemo(
    () => history.reduce((sum, item) => sum + item.failed_count, 0),
    [history]
  )
  const failRate = useMemo(() => {
    if (totalProcessed <= 0) return 0
    return Math.round((totalFailed / totalProcessed) * 100)
  }, [totalProcessed, totalFailed])

  const operationTips = useMemo(
    () => [
      `失败率 ${failRate}%（按历史任务累计），建议优先复核失败任务。`,
      `执行中任务 ${runningCount} 个，建议关注长时间 processing 状态。`,
      `已完成任务 ${completedCount} 个，可按类型复用成功模板。`,
    ],
    [failRate, runningCount, completedCount]
  )
  const workflowNotes = useMemo(
    () => [
      "主流程：创建导入任务 -> 查询进度 -> 回看历史，最后回到管理首页。",
      `执行中 ${runningCount} 个，已完成 ${completedCount} 个。`,
      `累计失败率 ${failRate}%，建议先处理 failed 任务。`,
    ],
    [runningCount, completedCount, failRate]
  )

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-3xl border border-[#dbeafe] bg-gradient-to-r from-[#eef2ff] via-[#f8faff] to-[#eef6ff] p-6 shadow-sm">
        <p className="text-xs font-medium tracking-[0.24em] text-[#4338ca]">ADMIN IMPORT WORKFLOW</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#1e1b4b]">批量导入与任务追踪</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#334155]">
          对齐原型导入台：支持创建导入任务、持续轮询任务进度、沉淀最近任务历史并快速回看处理结果。
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-[#c7d2fe] bg-white px-3 py-1 text-[#4338ca]">当前账号：{authUserId}</span>
          <span className="rounded-full border border-[#c7d2fe] bg-white px-3 py-1 text-[#4338ca]">历史任务：{history.length}</span>
        </div>
        <p className="mt-3 text-sm text-[#4338ca]">流程第 6/6 步：批量导入</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {ADMIN_FLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx < 5
                  ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]"
                  : "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"
              }`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-4 rounded-2xl border border-[#c7d2fe] bg-white/90 p-4">
          <p className="text-sm font-semibold text-[#4338ca]">主流程动作</p>
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            {workflowNotes.map((tip) => (
              <p key={tip} className="rounded-lg border border-[#c7d2fe] bg-[#eef2ff] px-3 py-2 text-xs text-[#4338ca]">
                {tip}
              </p>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => navigate(prevPath)} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">上一步：订阅套餐</button>
            <button type="button" onClick={() => navigate(homePath)} className="h-10 rounded-lg bg-[#1e1b4b] px-4 text-sm font-semibold text-white">主流程下一步：返回管理首页</button>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        <div className="rounded-2xl border border-[#dcfce7] bg-[#f0fdf4] p-4">
          <p className="text-xs text-[#166534]">已完成</p>
          <p className="mt-2 text-2xl font-semibold text-[#166534]">{completedCount}</p>
        </div>
        <div className="rounded-2xl border border-[#dbeafe] bg-[#eff6ff] p-4">
          <p className="text-xs text-[#1d4ed8]">执行中</p>
          <p className="mt-2 text-2xl font-semibold text-[#1d4ed8]">{runningCount}</p>
        </div>
        <div className="rounded-2xl border border-[#fee2e2] bg-[#fff1f2] p-4">
          <p className="text-xs text-[#9f1239]">失败任务</p>
          <p className="mt-2 text-2xl font-semibold text-[#9f1239]">{failedCount}</p>
        </div>
        <div className="rounded-2xl border border-[#ffedd5] bg-[#fff7ed] p-4">
          <p className="text-xs text-[#c2410c]">累计失败率</p>
          <p className="mt-2 text-2xl font-semibold text-[#c2410c]">{failRate}%</p>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        {operationTips.map((tip) => (
          <article key={tip} className="rounded-2xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
            <p className="text-sm text-[#374151]">{tip}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-(--app-border) bg-white p-5">
            <h3 className="mb-3 text-lg font-semibold text-[#111827]">创建导入任务</h3>
            <div className="grid gap-3 md:grid-cols-2">
              {JOB_TYPE_OPTIONS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`rounded-2xl border p-4 text-left transition ${
                    jobType === item.value
                      ? "border-[#6366f1] bg-[#eef2ff]"
                      : "border-[#e5e7eb] bg-[#fcfcfd] hover:border-[#c7d2fe]"
                  }`}
                  onClick={() => {
                    setJobType(item.value)
                    setFileName(item.value === "patient" ? "patients.json" : "prescriptions.json")
                  }}
                >
                  <p className="font-semibold text-[#111827]">{item.label}</p>
                  <p className="mt-1 text-xs text-(--app-muted-text)">{item.hint}</p>
                </button>
              ))}
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <Input value={jobType} onValueChange={setJobType} placeholder="导入任务类型（患者/处方）" />
              <Input value={fileName} onValueChange={setFileName} placeholder="导入文件名（例如 patients_2026.csv）" />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={() => createMutation.mutate()}
                disabled={createMutation.isPending || !jobType.trim() || !fileName.trim()}
              >
                {createMutation.isPending ? "创建中..." : "创建任务"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFileName(jobType === "patient" ? "patients.csv" : "prescriptions.csv")}
              >
                切换 CSV 模板
              </Button>
            </div>
            {createdJob ? (
              <p className="mt-3 text-sm text-(--app-muted-text)">最新任务：{createdJob.import_job_id}</p>
            ) : null}
          </section>

          <section className="rounded-2xl border border-(--app-border) bg-white p-5">
            <h3 className="mb-3 text-lg font-semibold text-[#111827]">任务详情</h3>
            <div className="flex flex-wrap gap-2">
              <Input value={queryJobId} onValueChange={setQueryJobId} placeholder="请输入导入任务 ID" />
              <Button type="button" onClick={() => refreshDetail()} disabled={!queryJobId.trim() || detailQuery.isFetching}>
                {detailQuery.isFetching ? "查询中..." : "查询任务"}
              </Button>
            </div>

            {detailQuery.isLoading ? <p className="mt-3">加载中...</p> : null}
            {detailQuery.error ? <p className="mt-3 text-red-600">查询失败，请检查任务 ID</p> : null}
            {detailData ? (
              <div className="mt-3 space-y-3 rounded-xl border border-[#e5e7eb] bg-[#fcfcfd] p-4 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <p>任务ID：{detailData.import_job_id}</p>
                  <span className={`rounded-full px-2 py-1 text-xs ${getStatusClass(detailData.status)}`}>
                    {getStatusLabel(detailData.status)}
                  </span>
                </div>
                <p>类型：{detailData.job_type}</p>
                <p>文件：{detailData.file_name}</p>
                <p>
                  统计：total={detailData.total_count}, success={detailData.success_count}, failed={detailData.failed_count}
                </p>
                <p>错误信息：{detailData.error_message || "-"}</p>
                <p>创建时间：{formatLocalTime(detailData.created_at)}</p>
                <p>更新时间：{formatLocalTime(detailData.updated_at)}</p>
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs text-(--app-muted-text)">
                    <span>任务进度</span>
                    <span>{`${progressPercent}%`}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-(--app-border)">
                    <div className="h-2 bg-(--app-primary)" style={{ width: `${progressPercent}%` }} />
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-(--app-muted-text)">请输入任务 ID 后查询详情</p>
            )}
          </section>
        </div>

        <section className="rounded-2xl border border-(--app-border) bg-white p-5">
          <h3 className="mb-3 text-lg font-semibold text-[#111827]">导入历史</h3>
          {history.length === 0 ? (
            <p className="text-sm text-(--app-muted-text)">暂无导入历史</p>
          ) : (
            <div className="space-y-2 text-sm">
              {history.map((item) => (
                <button
                  key={item.import_job_id}
                  type="button"
                  className="w-full rounded-xl border border-[#e5e7eb] bg-[#fcfcfd] p-3 text-left transition hover:border-[#c7d2fe]"
                  onClick={() => setQueryJobId(item.import_job_id)}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-[#111827]">{item.file_name}</p>
                    <span className={`rounded-full px-2 py-1 text-xs ${getStatusClass(item.status)}`}>
                      {getStatusLabel(item.status)}
                    </span>
                  </div>
                  <p className="text-(--app-muted-text)">任务ID：{item.import_job_id}</p>
                  <p className="text-(--app-muted-text)">类型：{item.job_type}</p>
                  <p className="text-(--app-muted-text)">
                    统计：total={item.total_count}, success={item.success_count}, failed={item.failed_count}
                  </p>
                  <p className="text-(--app-muted-text)">更新时间：{formatLocalTime(item.updated_at)}</p>
                </button>
              ))}
            </div>
          )}
        </section>
      </section>
    </div>
  )
}
