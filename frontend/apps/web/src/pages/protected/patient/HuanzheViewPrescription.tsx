import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  acceptPatientPrescriptionApi,
  getPrescriptionDetailApi,
  listPatientPrescriptionsApi,
} from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { getPatientWorkflowContext, setPatientWorkflowContext } from "@/utils/patientWorkflow"
import { showGlobalError } from "@/components/system/showGlobalError"
import { toast } from "@workspace/ui-components/stable/toast"

const WORKFLOW_STEPS = ["医生列表", "问诊申请", "诊疗处方", "配送追踪", "服务反馈"] as const

function statusLabel(status: string) {
  if (status === "issued") return "待确认"
  if (status === "accepted") return "已接受"
  if (status === "cancelled") return "已取消"
  return status
}

export default function HuanzheViewPrescriptionPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [selectedPrescriptionId, setSelectedPrescriptionId] = useState("")
  const [deliveryType, setDeliveryType] = useState("pharmacy")
  const qc = useQueryClient()

  useEffect(() => {
    const ctx = getPatientWorkflowContext()
    if (ctx.prescriptionId) setSelectedPrescriptionId(ctx.prescriptionId)
  }, [])

  const listQuery = useQuery({
    queryKey: ["huanzhe", "view-prescription", "list", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listPatientPrescriptionsApi({ auth_user_id: authUserId }),
  })

  useEffect(() => {
    if (selectedPrescriptionId) return
    const rows = listQuery.data ?? []
    if (rows.length === 0) return

    const ctx = getPatientWorkflowContext()
    const matched = ctx.prescriptionId
      ? rows.find((p) => p.prescription_id === ctx.prescriptionId)
      : undefined
    const selected = matched ?? rows[0]

    setSelectedPrescriptionId(selected.prescription_id)
    setPatientWorkflowContext({ prescriptionId: selected.prescription_id })
  }, [listQuery.data, selectedPrescriptionId])

  const detailQuery = useQuery({
    queryKey: [
      "huanzhe",
      "view-prescription",
      "detail",
      authUserId,
      selectedPrescriptionId,
    ],
    enabled: Boolean(authUserId.trim() && selectedPrescriptionId),
    queryFn: () =>
      getPrescriptionDetailApi(selectedPrescriptionId, { auth_user_id: authUserId }),
  })

  const acceptMutation = useMutation({
    mutationFn: () =>
      acceptPatientPrescriptionApi(selectedPrescriptionId, {
        auth_user_id: authUserId,
        delivery_type: deliveryType,
      }),
    onSuccess: () => {
      setPatientWorkflowContext({ prescriptionId: selectedPrescriptionId })
      toast.success("已接受处方并提交配送")
      qc.invalidateQueries({
        queryKey: ["huanzhe", "view-prescription", "list", authUserId],
      })
      qc.invalidateQueries({
        queryKey: [
          "huanzhe",
          "view-prescription",
          "detail",
          authUserId,
          selectedPrescriptionId,
        ],
      })
    },
    onError: (e) => showGlobalError(e),
  })

  const list = listQuery.data ?? []

  const prescriptionStats = useMemo(() => ({
    total: list.length,
    issued: list.filter((item) => item.status === "issued").length,
    accepted: list.filter((item) => item.status === "accepted").length,
    current: selectedPrescriptionId ? 1 : 0,
  }), [list, selectedPrescriptionId])

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#f0d8c7] bg-[linear-gradient(132deg,#8b1a1a_0%,#c2452f_45%,#e3b35a_100%)] p-6 text-white md:p-8">
        <p className="text-xs tracking-[0.2em] text-white/90">PRESCRIPTION REVIEW</p>
        <h2 className="mt-2 text-3xl font-semibold md:text-4xl">诊疗处方</h2>
        <p className="mt-2 text-sm text-white/90 md:text-base">步骤 3/5：查看处方详情并确认配送方式。</p>

        <div className="mt-4 flex w-full max-w-md gap-2">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {WORKFLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx < 2
                  ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]"
                  : idx === 2
                    ? "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"
                    : "border-white/35 bg-transparent text-white/85"
              }`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => navigate("/huanzhe/patient-chat")} className="h-10 rounded-lg border border-white/35 bg-transparent px-4 text-sm text-white">上一步：在线问诊</button>
          <button type="button" onClick={() => navigate("/huanzhe/medication-delivery")} className="h-10 rounded-lg bg-white px-4 text-sm font-semibold text-[#8b1a1a]">下一步：配送追踪</button>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4">
          <p className="text-xs text-[#1d4ed8]">处方总数</p>
          <p className="mt-1 text-2xl font-bold text-[#2563eb]">{prescriptionStats.total}</p>
        </article>
        <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4">
          <p className="text-xs text-[#c2410c]">待确认</p>
          <p className="mt-1 text-2xl font-bold text-[#c2410c]">{prescriptionStats.issued}</p>
        </article>
        <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-4">
          <p className="text-xs text-[#166534]">已接受</p>
          <p className="mt-1 text-2xl font-bold text-[#15803d]">{prescriptionStats.accepted}</p>
        </article>
        <article className="rounded-xl border border-[#fee2e2] bg-[#fff1f2] p-4">
          <p className="text-xs text-[#be123c]">当前选择</p>
          <p className="mt-1 text-2xl font-bold text-[#be123c]">{prescriptionStats.current}</p>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1.4fr]">
        <article className="rounded-xl border border-[#f0e3d5] bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#2f241d]">处方列表</h3>
            <span className="text-xs text-[#8d7b70]">共 {list.length} 条</span>
          </div>
          <div className="space-y-2">
            {list.map((p) => (
              <button
                key={p.prescription_id}
                type="button"
                onClick={() => {
                  setSelectedPrescriptionId(p.prescription_id)
                  setPatientWorkflowContext({ prescriptionId: p.prescription_id })
                }}
                className={`w-full rounded-lg border p-3 text-left text-sm transition ${
                  selectedPrescriptionId === p.prescription_id
                    ? "border-[#8b1a1a] bg-[#fff5ee]"
                    : "border-[#eaded3] bg-white hover:bg-[#fffaf7]"
                }`}
              >
                <p className="font-medium text-[#3f3128]">{p.prescription_id}</p>
                <p className="mt-1 text-xs text-[#7a675b]">状态：{statusLabel(p.status)}</p>
              </button>
            ))}
            {list.length === 0 ? <p className="text-sm text-[#8d7c70]">暂无处方</p> : null}
          </div>
        </article>

        {detailQuery.data ? (
          <article className="rounded-xl border border-[#f0e3d5] bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-[#2f241d]">处方详情</h3>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="rounded-lg bg-[#fff8f3] p-4 text-sm text-[#6b5a4f]">
                <p>处方ID：{detailQuery.data.prescription_id}</p>
                <p>问诊ID：{detailQuery.data.consultation_id}</p>
                <p>状态：{statusLabel(detailQuery.data.status)}</p>
                <p>医嘱：{detailQuery.data.advice || "-"}</p>
              </div>
              <div className="rounded-lg bg-[#f7fbff] p-4 text-sm text-[#6b5a4f]">
                <p className="font-medium text-[#3f3128]">配送设置</p>
                <select
                  value={deliveryType}
                  onChange={(e) => setDeliveryType(e.target.value)}
                  className="mt-2 h-10 w-full rounded-lg border border-[#e7d8c8] px-3 text-sm"
                >
                  <option value="pharmacy">院内药房配送</option>
                  <option value="drugstore">合作药店配送</option>
                </select>
                <p className="mt-2 text-xs text-[#8a786c]">确认后将自动进入配送追踪流程。</p>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-[#f0e3d5] bg-white p-4">
              <p className="mb-2 text-sm font-semibold text-[#2f241d]">药物明细</p>
              <div className="space-y-2 text-sm text-[#6b5a4f]">
                {(detailQuery.data.items ?? []).map((m) => (
                  <p key={m.item_id}>
                    {m.medicine_name} / {m.dosage_text || "-"} / {m.unit || "-"} / {m.usage_text || "-"}
                  </p>
                ))}
                {(detailQuery.data.items ?? []).length === 0 ? <p>暂无药物明细</p> : null}
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#f3e8d7] bg-[#fff9f3] p-3">
              <p className="text-xs font-semibold tracking-[0.12em] text-[#9a7b65]">主流程动作</p>
              <p className="mt-1 text-xs text-[#7c4a2f]">建议顺序：先接受处方，再进入配送追踪。</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={acceptMutation.isPending}
                  onClick={() => acceptMutation.mutate()}
                  className="h-10 rounded-lg bg-[#8b1a1a] px-5 text-sm font-medium text-white disabled:opacity-60"
                >
                  接受处方
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/huanzhe/patient-chat")}
                  className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]"
                >
                  辅助：返回医患沟通
                </button>
                <button
                  type="button"
                  disabled={!selectedPrescriptionId}
                  onClick={() => navigate("/huanzhe/medication-delivery")}
                  className="ml-auto h-10 rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  主流程下一步：查看配送
                </button>
              </div>
            </div>
          </article>
        ) : (
          <article className="rounded-xl border border-[#f0e3d5] bg-white p-6 text-sm text-[#8d7c70] shadow-sm">
            请选择左侧处方查看详情。
          </article>
        )}
      </section>
    </div>
  )
}
