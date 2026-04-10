import ChuanchengCourseDetailVariantBase from "@/pages/protected/learning/ChuanchengCourseDetailVariantBase"

export default function LearningCourseVideoLinzhengPage() {
  return (
    <ChuanchengCourseDetailVariantBase
      config={{
        title: "临证思维视频课",
        subtitle: "以真实门诊流程为线索建立临证判断与处置框架。",
        gradient: "from-[#a78bfa] to-[#7c3aed]",
        tags: ["视频", "临证", "门诊思维"],
        stats: ["14 节", "病例推演", "导师点评"],
        highlights: ["首诊信息抓取", "证候演变判断", "处方与随访闭环"],
      }}
    />
  )
}
