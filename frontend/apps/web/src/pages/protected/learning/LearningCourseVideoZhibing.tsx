import ChuanchengCourseDetailVariantBase from "@/pages/protected/learning/ChuanchengCourseDetailVariantBase"

export default function LearningCourseVideoZhibingPage() {
  return (
    <ChuanchengCourseDetailVariantBase
      config={{
        title: "治病策略视频课",
        subtitle: "围绕治则治法、配伍逻辑与疗效追踪的临床策略课程。",
        gradient: "from-[#34d399] to-[#059669]",
        tags: ["视频", "治法", "临床策略"],
        stats: ["16 节", "案例拆解", "阶段测评"],
        highlights: ["治则治法的选择路径", "组方配伍的取舍原则", "复诊随访与疗效评估"],
      }}
    />
  )
}
