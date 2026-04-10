import HuanzheConsultationVariantBase from "@/pages/protected/patient/HuanzheConsultationVariantBase"

export default function HuanzheAppointmentOfflinePage() {
  return (
    <HuanzheConsultationVariantBase
      config={{
        title: "线下面诊预约",
        subtitle: "步骤 1/5：选择面诊医生与时间，完成线下预约登记。",
        defaultMode: "offline",
        nextLabel: "下一步：进入候诊",
        nextTo: "/huanzhe/waiting-queue",
      }}
    />
  )
}
