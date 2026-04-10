import ChuanchengArticleDetailBase from "@/pages/protected/learning/ChuanchengArticleDetailBase"

export default function LearningCourseArticleGuizhiPage() {
  return (
    <ChuanchengArticleDetailBase
      config={{
        title: "桂枝法与附子法",
        subtitle: "比较两法适应证、禁忌与联合应用边界。",
        gradient: "from-[#ff8c00] to-[#ff6633]",
        tags: ["治法", "桂枝", "附子"],
        reading: "25 分钟",
        level: "中级",
        focus: "治法对照",
        outline: ["桂枝法辨析", "附子法边界", "联合使用策略"],
      }}
    />
  )
}
