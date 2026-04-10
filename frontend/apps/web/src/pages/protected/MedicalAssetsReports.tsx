import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  listCourseConsultationsApi,
  listCourseReportsApi,
  listPatientCoursesApi,
  listTongueImagesApi,
  listWellPointsApi,
  submitWellPointsApi,
  uploadReportApi,
  uploadTongueImageApi,
  type ConsultationItem,
  type MedicalCourseItem,
  type ReportItem,
  type TongueImageItem,
  type WellPointItem,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { Button } from "@workspace/ui-components/stable/button"
import { Input } from "@workspace/ui-components/stable/input"
import { toast } from "@workspace/ui-components/stable/toast"

export default function MedicalAssetsReportsPage() {
  const [authUserId] = useState(getAuthUserId())
  const [selectedCourseId, setSelectedCourseId] = useState("")
  const [selectedConsultationId, setSelectedConsultationId] = useState("")

  const [tongueImageUrl, setTongueImageUrl] = useState("")
  const [tongueShotPart, setTongueShotPart] = useState("full")

  const [meridianCode, setMeridianCode] = useState("HT")
  const [pointName, setPointName] = useState("少冲")
  const [pointSide, setPointSide] = useState("left")
  const [pointScore, setPointScore] = useState("3.5")

  const [reportType, setReportType] = useState("followup")
  const [reportTitle, setReportTitle] = useState("")
  const [reportAttachmentUrl, setReportAttachmentUrl] = useState("")

  const qc = useQueryClient()

  const coursesQuery = useQuery({
    queryKey: ["medical-assets", "courses", authUserId],
    queryFn: () => listPatientCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["medical-assets", "consultations", authUserId, selectedCourseId],
    enabled: Boolean(selectedCourseId),
    queryFn: () => listCourseConsultationsApi(selectedCourseId, { auth_user_id: authUserId }),
  })

  const reportsQuery = useQuery({
    queryKey: ["medical-assets", "reports", authUserId, selectedCourseId],
    enabled: Boolean(selectedCourseId),
    queryFn: () => listCourseReportsApi(selectedCourseId, { auth_user_id: authUserId }),
  })

  const tongueImagesQuery = useQuery({
    queryKey: ["medical-assets", "tongue-images", authUserId, selectedConsultationId],
    enabled: Boolean(selectedConsultationId),
    queryFn: () => listTongueImagesApi(selectedConsultationId, { auth_user_id: authUserId }),
  })

  const wellPointsQuery = useQuery({
    queryKey: ["medical-assets", "well-points", authUserId, selectedConsultationId],
    enabled: Boolean(selectedConsultationId),
    queryFn: () => listWellPointsApi(selectedConsultationId, { auth_user_id: authUserId }),
  })

  const uploadTongueMutation = useMutation({
    mutationFn: () => {
      if (!selectedConsultationId.trim() || !tongueImageUrl.trim()) {
        throw new Error("请先选择诊疗并填写图像地址")
      }
      return uploadTongueImageApi(selectedConsultationId, {
        auth_user_id: authUserId,
        image_url: tongueImageUrl,
        shot_part: tongueShotPart || undefined,
      })
    },
    onSuccess: () => {
      toast.success("舌象已上传")
      setTongueImageUrl("")
      qc.invalidateQueries({
        queryKey: ["medical-assets", "tongue-images", authUserId, selectedConsultationId],
      })
    },
    onError: (e) => showGlobalError(e),
  })

  const submitWellPointsMutation = useMutation({
    mutationFn: () => {
      if (!selectedConsultationId.trim()) {
        throw new Error("请先选择诊疗")
      }
      return submitWellPointsApi(selectedConsultationId, {
        auth_user_id: authUserId,
        measurements: [
          {
            meridian_code: meridianCode,
            point_name: pointName,
            side: pointSide || undefined,
            score: Number(pointScore),
          },
        ],
      })
    },
    onSuccess: () => {
      toast.success("井穴测评已提交")
      qc.invalidateQueries({
        queryKey: ["medical-assets", "well-points", authUserId, selectedConsultationId],
      })
    },
    onError: (e) => showGlobalError(e),
  })

  const uploadReportMutation = useMutation({
    mutationFn: () => {
      if (!selectedCourseId.trim() || !reportType.trim() || !reportTitle.trim()) {
        throw new Error("请先选择病程并填写报告类型与标题")
      }
      return uploadReportApi({
        auth_user_id: authUserId,
        course_id: selectedCourseId,
        consultation_id: selectedConsultationId || undefined,
        report_type: reportType,
        title: reportTitle,
        attachment_url: reportAttachmentUrl || undefined,
      })
    },
    onSuccess: () => {
      toast.success("报告上传成功")
      setReportTitle("")
      setReportAttachmentUrl("")
      qc.invalidateQueries({
        queryKey: ["medical-assets", "reports", authUserId, selectedCourseId],
      })
    },
    onError: (e) => showGlobalError(e),
  })

  const courseCount = coursesQuery.data?.length ?? 0
  const consultationCount = consultationsQuery.data?.length ?? 0
  const reportCount = reportsQuery.data?.length ?? 0

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-3xl border border-[#dbeafe] bg-gradient-to-r from-[#eff6ff] via-[#f8fbff] to-[#ecfeff] p-6 shadow-sm">
        <p className="text-xs font-medium tracking-[0.24em] text-[#0369a1]">MEDICAL ASSETS STATION</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#0f172a]">诊疗资料与病程报告中心</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#334155]">
          对齐原型流程：先定位病程与诊疗，再上传舌象和井穴测评，最后提交病程报告并回看完整资料。
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-[#bae6fd] bg-white px-3 py-1 text-[#0c4a6e]">当前账号：{authUserId}</span>
          <span className="rounded-full border border-[#bae6fd] bg-white px-3 py-1 text-[#0c4a6e]">当前病程：{selectedCourseId || "未选择"}</span>
          <span className="rounded-full border border-[#bae6fd] bg-white px-3 py-1 text-[#0c4a6e]">当前诊疗：{selectedConsultationId || "未选择"}</span>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-[#dbeafe] bg-[#eff6ff] p-4">
          <p className="text-xs text-[#1d4ed8]">可用病程</p>
          <p className="mt-2 text-2xl font-semibold text-[#1d4ed8]">{courseCount}</p>
        </div>
        <div className="rounded-2xl border border-[#e0e7ff] bg-[#eef2ff] p-4">
          <p className="text-xs text-[#4338ca]">病程诊疗记录</p>
          <p className="mt-2 text-2xl font-semibold text-[#4338ca]">{consultationCount}</p>
        </div>
        <div className="rounded-2xl border border-[#ccfbf1] bg-[#f0fdfa] p-4">
          <p className="text-xs text-[#0f766e]">病程报告数</p>
          <p className="mt-2 text-2xl font-semibold text-[#0f766e]">{reportCount}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-(--app-border) bg-white p-5">
        <h3 className="mb-3 text-lg font-semibold text-[#111827]">病程与诊疗选择</h3>
        <div className="grid gap-5 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-sm text-(--app-muted-text)">病程列表</p>
            <div className="space-y-2 text-sm">
              {(coursesQuery.data ?? []).map((c: MedicalCourseItem) => (
                <div key={c.course_id} className="rounded-xl border border-[#e5e7eb] bg-[#fcfcfd] p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p>{`${c.course_id} / ${c.disease_name} / ${c.status}`}</p>
                    <Button
                      type="button"
                      variant={selectedCourseId === c.course_id ? "primary" : "outline"}
                      onClick={() => {
                        setSelectedCourseId(c.course_id)
                        setSelectedConsultationId("")
                      }}
                    >
                      {selectedCourseId === c.course_id ? "已选择" : "选择病程"}
                    </Button>
                  </div>
                </div>
              ))}
              {coursesQuery.data?.length === 0 ? <p className="text-(--app-muted-text)">暂无病程数据</p> : null}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm text-(--app-muted-text)">诊疗列表</p>
            <div className="space-y-2 text-sm">
              {(consultationsQuery.data ?? []).map((con: ConsultationItem) => (
                <div key={con.consultation_id} className="rounded-xl border border-[#e5e7eb] bg-[#fcfcfd] p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p>{`${con.consultation_id} / ${con.consultation_type}`}</p>
                    <Button
                      type="button"
                      variant={selectedConsultationId === con.consultation_id ? "primary" : "outline"}
                      onClick={() => setSelectedConsultationId(con.consultation_id)}
                    >
                      {selectedConsultationId === con.consultation_id ? "已选择" : "选择诊疗"}
                    </Button>
                  </div>
                </div>
              ))}
              {selectedCourseId && consultationsQuery.data?.length === 0 ? (
                <p className="text-(--app-muted-text)">当前病程暂无诊疗记录</p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-(--app-border) bg-white p-5">
          <h3 className="mb-3 text-lg font-semibold text-[#111827]">舌象上传</h3>
          <p className="mb-3 text-sm text-(--app-muted-text)">当前诊疗：{selectedConsultationId || "未选择"}</p>
          <div className="grid gap-3 md:grid-cols-2">
            <Input value={tongueImageUrl} onValueChange={setTongueImageUrl} placeholder="图像地址（URL）" />
            <Input value={tongueShotPart} onValueChange={setTongueShotPart} placeholder="拍摄部位（舌背/舌腹）" />
          </div>
          <div className="mt-3">
            <Button
              type="button"
              onClick={() => uploadTongueMutation.mutate()}
              disabled={!selectedConsultationId.trim() || !tongueImageUrl.trim() || uploadTongueMutation.isPending}
            >
              {uploadTongueMutation.isPending ? "提交中..." : "提交舌象"}
            </Button>
          </div>
          <div className="mt-3 space-y-1 text-sm text-(--app-muted-text)">
            {(tongueImagesQuery.data ?? []).map((img: TongueImageItem) => (
              <p key={img.image_id}>{`${img.image_id} / ${img.shot_part || "-"} / ${img.image_url}`}</p>
            ))}
            {selectedConsultationId && tongueImagesQuery.data?.length === 0 ? <p>暂无舌象记录</p> : null}
          </div>
        </section>

        <section className="rounded-2xl border border-(--app-border) bg-white p-5">
          <h3 className="mb-3 text-lg font-semibold text-[#111827]">井穴自测</h3>
          <div className="grid gap-3 md:grid-cols-2">
            <Input value={meridianCode} onValueChange={setMeridianCode} placeholder="经络编码（如 HT）" />
            <Input value={pointName} onValueChange={setPointName} placeholder="穴位名称（如 少冲）" />
            <Input value={pointSide} onValueChange={setPointSide} placeholder="左右侧（left/right）" />
            <Input value={pointScore} onValueChange={setPointScore} placeholder="测量分值" />
          </div>
          <div className="mt-3">
            <Button
              type="button"
              onClick={() => submitWellPointsMutation.mutate()}
              disabled={!selectedConsultationId.trim() || submitWellPointsMutation.isPending}
            >
              {submitWellPointsMutation.isPending ? "提交中..." : "提交自测"}
            </Button>
          </div>
          <div className="mt-3 space-y-1 text-sm text-(--app-muted-text)">
            {(wellPointsQuery.data ?? []).map((w: WellPointItem) => (
              <p key={w.measurement_id}>{`${w.meridian_code}/${w.point_name}/${w.side || "-"} = ${w.score}`}</p>
            ))}
            {selectedConsultationId && wellPointsQuery.data?.length === 0 ? <p>暂无井穴测评记录</p> : null}
          </div>
        </section>
      </section>

      <section className="rounded-2xl border border-(--app-border) bg-white p-5">
        <h3 className="mb-3 text-lg font-semibold text-[#111827]">病程报告</h3>
        <p className="mb-3 text-sm text-(--app-muted-text)">当前病程：{selectedCourseId || "未选择"}</p>
        <div className="grid gap-3 md:grid-cols-3">
          <Input value={reportType} onValueChange={setReportType} placeholder="报告类型" />
          <Input value={reportTitle} onValueChange={setReportTitle} placeholder="报告标题" />
          <Input value={reportAttachmentUrl} onValueChange={setReportAttachmentUrl} placeholder="附件地址（URL）" />
        </div>
        <div className="mt-3">
          <Button
            type="button"
            onClick={() => uploadReportMutation.mutate()}
            disabled={!selectedCourseId.trim() || !reportType.trim() || !reportTitle.trim() || uploadReportMutation.isPending}
          >
            {uploadReportMutation.isPending ? "上传中..." : "上传报告"}
          </Button>
        </div>
        <div className="mt-3 space-y-1 text-sm text-(--app-muted-text)">
          {(reportsQuery.data ?? []).map((r: ReportItem) => (
            <p key={r.report_id}>{`${r.report_id} / ${r.report_type} / ${r.title}`}</p>
          ))}
          {selectedCourseId && reportsQuery.data?.length === 0 ? <p>当前病程暂无报告</p> : null}
        </div>
      </section>
    </div>
  )
}

