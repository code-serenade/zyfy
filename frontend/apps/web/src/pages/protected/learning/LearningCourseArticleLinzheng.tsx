import ChuanchengArticleDetailBase from "@/pages/protected/learning/ChuanchengArticleDetailBase"

export default function LearningCourseArticleLinzhengPage() {
  return (
    <ChuanchengArticleDetailBase
      config={{
        title: "卢氏临证专题",
        subtitle: "围绕典型医案拆解证候、处方与复诊调方逻辑。",
        gradient: "from-[#7c3aed] to-[#5b21b6]",
        tags: ["医案", "临证", "复盘"],
        reading: "20-35 分钟",
        level: "中级",
        focus: "医案复盘",
        outline: ["临证总纲", "核心病机", "复诊调方"],
      }}
    />
  )
}
