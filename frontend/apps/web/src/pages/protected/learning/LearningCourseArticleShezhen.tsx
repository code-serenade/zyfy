import ChuanchengArticleDetailBase from "@/pages/protected/learning/ChuanchengArticleDetailBase"

export default function LearningCourseArticleShezhenPage() {
  return (
    <ChuanchengArticleDetailBase
      config={{
        title: "全息舌诊图文课",
        subtitle: "从舌质、苔色、津液到动态变化进行图文解读。",
        gradient: "from-[#14b8a6] to-[#0f766e]",
        tags: ["舌诊", "图文", "诊断"],
        reading: "30 分钟",
        level: "进阶",
        focus: "图谱训练",
        outline: ["舌质判读", "舌苔变化", "动态评估"],
      }}
    />
  )
}
