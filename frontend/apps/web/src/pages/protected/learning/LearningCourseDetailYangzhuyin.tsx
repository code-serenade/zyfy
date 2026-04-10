import ChuanchengCourseDetailVariantBase from "@/pages/protected/learning/ChuanchengCourseDetailVariantBase"

export default function LearningCourseDetailYangzhuyinPage() {
  return (
    <ChuanchengCourseDetailVariantBase
      config={{
        title: "阳主阴从核心理论班",
        subtitle: "理论体系与临床应用的高密度课程。",
        gradient: "from-[#2563eb] to-[#1d4ed8]",
        tags: ["进阶", "理论", "体系"],
        stats: ["8 周", "理论框架", "结业答辩"],
        highlights: ["阳主阴从总论", "理论到临床映射", "边界讨论与结业答辩"],
      }}
    />
  )
}
