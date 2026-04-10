import ChuanchengCourseDetailVariantBase from "@/pages/protected/learning/ChuanchengCourseDetailVariantBase"

export default function LearningCourseDetailShezhenPage() {
  return (
    <ChuanchengCourseDetailVariantBase
      config={{
        title: "全息舌诊与脉诊联合判读",
        subtitle: "诊断标准化与临床一致性训练。",
        gradient: "from-[#14b8a6] to-[#0f766e]",
        tags: ["进阶", "舌脉", "判读"],
        stats: ["10 周", "标准化", "综合测评"],
        highlights: ["采集标准与样本质控", "联合判读策略", "终期临床一致性测评"],
      }}
    />
  )
}
