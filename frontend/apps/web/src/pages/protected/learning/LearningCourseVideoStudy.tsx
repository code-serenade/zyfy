import ChuanchengCourseDetailVariantBase from "@/pages/protected/learning/ChuanchengCourseDetailVariantBase"

export default function LearningCourseVideoStudyPage() {
  return (
    <ChuanchengCourseDetailVariantBase
      config={{
        title: "视频学习总览",
        subtitle: "按基础、进阶、临证三段组织的系统化视频课程导航。",
        gradient: "from-[#fb923c] to-[#f97316]",
        tags: ["视频", "总览", "学习路径"],
        stats: ["42 节", "分层学习", "随学随测"],
        highlights: ["基础模块循序打底", "进阶模块专题突破", "临证模块案例串联"],
      }}
    />
  )
}
