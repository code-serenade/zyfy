import ChuanchengCourseDetailVariantBase from "@/pages/protected/learning/ChuanchengCourseDetailVariantBase"

export default function LearningCourseVideoYixuePage() {
  return (
    <ChuanchengCourseDetailVariantBase
      config={{
        title: "医学生理与辨证视频课",
        subtitle: "聚焦脏腑经络、生理病机与辨证思路的视频化训练。",
        gradient: "from-[#60a5fa] to-[#2563eb]",
        tags: ["视频", "医学生理", "辨证"],
        stats: ["18 节", "重点批注", "课后测验"],
        highlights: ["脏腑经络核心框架", "病机与症候对应", "辨证分型速记法"],
      }}
    />
  )
}
