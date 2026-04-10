import ChuanchengCourseDetailVariantBase from "@/pages/protected/learning/ChuanchengCourseDetailVariantBase"

export default function LearningCourseVideoYangzhuyinPage() {
  return (
    <ChuanchengCourseDetailVariantBase
      config={{
        title: "阳主阴从视频课",
        subtitle: "围绕阳主阴从理论展开证治转化与处方实践演练。",
        gradient: "from-[#f472b6] to-[#be185d]",
        tags: ["视频", "阳主阴从", "理论实践"],
        stats: ["9 节", "理论串讲", "病例实践"],
        highlights: ["理论脉络梳理", "证治转换路径", "临床用方策略"],
      }}
    />
  )
}
