import HuanzheConsultationVariantBase from "@/pages/protected/patient/HuanzheConsultationVariantBase"

export default function HuanzheWaitingQueuePage() {
  return (
    <HuanzheConsultationVariantBase
      config={{
        title: "候诊队列",
        subtitle: "步骤 1/5：查看预约记录与接诊状态，等待医生开始问诊。",
        defaultMode: "online",
        nextLabel: "下一步：医患沟通",
        nextTo: "/huanzhe/patient-chat",
      }}
    />
  )
}
