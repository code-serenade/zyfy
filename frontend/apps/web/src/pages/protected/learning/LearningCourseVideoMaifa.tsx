import ChuanchengCourseDetailVariantBase from "@/pages/protected/learning/ChuanchengCourseDetailVariantBase"

export default function LearningCourseVideoMaifaPage() {
  return (
    <ChuanchengCourseDetailVariantBase
      config={{
        title: "脉法视频专项",
        subtitle: "通过分型演示与病例对照强化脉象识别与判断准确率。",
        gradient: "from-[#facc15] to-[#ca8a04]",
        tags: ["视频", "脉法", "专项"],
        stats: ["10 节", "脉象演示", "对照训练"],
        highlights: ["常见脉象辨识", "脉证合参方法", "误判纠偏清单"],
      }}
    />
  )
}
