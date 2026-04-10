import ChuanchengArticleDetailBase from "@/pages/protected/learning/ChuanchengArticleDetailBase"

export default function LearningCourseArticleYangzhuyinPage() {
  return (
    <ChuanchengArticleDetailBase
      config={{
        title: "阳主阴从论",
        subtitle: "系统梳理扶阳核心理论与临床落地原则。",
        gradient: "from-[#2563eb] to-[#1d4ed8]",
        tags: ["理论", "扶阳", "核心"],
        reading: "40 分钟",
        level: "高级",
        focus: "理论体系",
        outline: ["理论起点", "临床映射", "边界与反思"],
      }}
    />
  )
}
