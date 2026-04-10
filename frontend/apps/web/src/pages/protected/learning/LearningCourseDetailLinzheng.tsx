import ChuanchengCourseDetailVariantBase from "@/pages/protected/learning/ChuanchengCourseDetailVariantBase"

export default function LearningCourseDetailLinzhengPage() {
  return (
    <ChuanchengCourseDetailVariantBase
      config={{
        title: "卢氏临证医案精修",
        subtitle: "围绕真实病程建立临床决策模型。",
        gradient: "from-[#7c3aed] to-[#5b21b6]",
        tags: ["进阶", "医案", "精修"],
        stats: ["6 周", "案例复盘", "导师点评"],
        highlights: ["病程拆解方法", "证据链拼接", "复诊调方与疗效评估"],
      }}
    />
  )
}
