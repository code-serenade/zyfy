import ChuanchengCourseDetailVariantBase from "@/pages/protected/learning/ChuanchengCourseDetailVariantBase"

export default function LearningCourseDetailGuizhiPage() {
  return (
    <ChuanchengCourseDetailVariantBase
      config={{
        title: "桂枝法专项训练营",
        subtitle: "从理论、辨证、处方到复诊调整的全链路训练。",
        gradient: "from-[#ff8c00] to-[#ff6633]",
        tags: ["进阶", "训练营", "桂枝法"],
        stats: ["8 周", "阶段作业", "证书考核"],
        highlights: ["桂枝法理论导入", "病例演练与方证对应", "结业测评与答辩"],
      }}
    />
  )
}
