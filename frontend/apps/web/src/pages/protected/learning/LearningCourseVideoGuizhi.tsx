import ChuanchengCourseDetailVariantBase from "@/pages/protected/learning/ChuanchengCourseDetailVariantBase"

export default function LearningCourseVideoGuizhiPage() {
  return (
    <ChuanchengCourseDetailVariantBase
      config={{
        title: "桂枝法视频精讲",
        subtitle: "从方义到加减运用，完整梳理桂枝法临床应用场景。",
        gradient: "from-[#fb7185] to-[#e11d48]",
        tags: ["视频", "桂枝法", "方证"],
        stats: ["12 节", "方证对照", "随堂练习"],
        highlights: ["桂枝法立法依据", "常见证型的加减思路", "典型病例复盘"],
      }}
    />
  )
}
