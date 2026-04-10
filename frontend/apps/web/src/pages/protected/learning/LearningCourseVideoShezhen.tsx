import ChuanchengCourseDetailVariantBase from "@/pages/protected/learning/ChuanchengCourseDetailVariantBase"

export default function LearningCourseVideoShezhenPage() {
  return (
    <ChuanchengCourseDetailVariantBase
      config={{
        title: "舌诊视频专项",
        subtitle: "针对舌象采集、判读与病机映射进行结构化训练。",
        gradient: "from-[#22d3ee] to-[#0891b2]",
        tags: ["视频", "舌诊", "判读"],
        stats: ["11 节", "图像标注", "评分标准"],
        highlights: ["舌质舌苔判读要点", "采集质量控制", "舌象与病机关联"],
      }}
    />
  )
}
